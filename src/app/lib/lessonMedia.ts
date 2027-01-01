/** What a video or interactive lesson shows above its notes. */
export type LessonMedia =
  | { kind: "video"; video: IVideoPayload }
  | { kind: "exercise"; exerciseId: string }
  | {
      kind: "embed";
      provider: EmbedProvider;
      /** The iframe's `src`, absent when the URL has no embed form. */
      src?: string;
      /** The playground on its own site, absent when the URL is not the provider's. */
      href?: string;
      height: number;
    };

const DEFAULT_EMBED_HEIGHT = 480;

const PROVIDER_HOSTS: Record<VideoProvider | EmbedProvider, string[]> = {
  youtube: ["youtube.com", "youtu.be", "youtube-nocookie.com"],
  vimeo: ["vimeo.com"],
  codepen: ["codepen.io"],
  stackblitz: ["stackblitz.com"],
  codesandbox: ["codesandbox.io", "csb.app"],
};

/** The URL, if it is https on one of the provider's hosts — the backend's rule, rechecked. */
function providerUrl(
  provider: VideoProvider | EmbedProvider,
  url: string,
): URL | undefined {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return undefined;
  }
  const onHost = PROVIDER_HOSTS[provider].some(
    (host) => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`),
  );
  return parsed.protocol === "https:" && onHost ? parsed : undefined;
}

/** Whether the backend would accept the URL for this provider: https on one of its hosts. */
export function isProviderUrl(
  provider: VideoProvider | EmbedProvider,
  url: string,
) {
  return !!providerUrl(provider, url);
}

/** The player URL for a YouTube or Vimeo link; YouTube plays without tracking cookies. */
export function videoEmbedUrl(
  provider: VideoProvider,
  url: string,
): string | undefined {
  const parsed = providerUrl(provider, url);
  if (!parsed) return undefined;
  const path = parsed.pathname.split("/").filter(Boolean);

  if (provider === "youtube") {
    const id =
      parsed.hostname === "youtu.be"
        ? path[0]
        : ["embed", "shorts", "live"].includes(path[0])
          ? path[1]
          : parsed.searchParams.get("v");
    return id && /^[\w-]{6,}$/.test(id)
      ? `https://www.youtube-nocookie.com/embed/${id}`
      : undefined;
  }
  const id = path.find((part) => /^\d+$/.test(part));
  return id ? `https://player.vimeo.com/video/${id}` : undefined;
}

/** The iframe URL for a playground link, in each provider's embed form. */
export function playgroundEmbedUrl(
  provider: EmbedProvider,
  url: string,
): string | undefined {
  const parsed = providerUrl(provider, url);
  if (!parsed) return undefined;

  if (provider === "codepen") {
    parsed.pathname = parsed.pathname.replace(
      /\/(pen|full|details)\//,
      "/embed/",
    );
    if (!parsed.pathname.includes("/embed/")) return undefined;
    if (!parsed.searchParams.has("default-tab")) {
      parsed.searchParams.set("default-tab", "result");
    }
  } else if (provider === "stackblitz") {
    parsed.searchParams.set("embed", "1");
  } else if (parsed.hostname.endsWith("codesandbox.io")) {
    const id = /^\/(?:s|p\/sandbox|embed)\/([\w-]+)/.exec(parsed.pathname)?.[1];
    if (!id) return undefined;
    parsed.pathname = `/embed/${id}`;
  }
  return parsed.href;
}

/** The lesson's media, when its payload has the shape its content type needs. */
export function lessonMedia(lesson: ILesson): LessonMedia | undefined {
  const { contentType, payload } = lesson;
  if (!payload) return undefined;
  if (contentType === "video" && "source" in payload) {
    return { kind: "video", video: payload };
  }
  if (contentType !== "interactive" || !("kind" in payload)) return undefined;
  if (payload.kind === "exercise") {
    return { kind: "exercise", exerciseId: payload.exerciseId };
  }
  return {
    kind: "embed",
    provider: payload.provider,
    src: playgroundEmbedUrl(payload.provider, payload.url),
    href: providerUrl(payload.provider, payload.url)?.href,
    height: payload.height ?? DEFAULT_EMBED_HEIGHT,
  };
}
