import axiosInstance from "../axios";
import type { RequestOptions } from "../request";

export default {
  /**
   * A link for `<video>`, `<track>` or `<img>`, which cannot send the bearer
   * token. The backend may answer with a path, so it is made absolute against
   * the API.
   */
  signedUrl: async (
    id: string,
    options: RequestOptions = {},
  ): Promise<ISignedFileUrl> => {
    const { data } = await axiosInstance.post<ServerResponse<ISignedFileUrl>>(
      `/files/${id}/signed-url`,
      undefined,
      options,
    );
    const base = axiosInstance.defaults.baseURL ?? window.location.origin;
    return {
      ...data.data,
      url: new URL(data.data.url, new URL(base, window.location.origin)).href,
    };
  },
};
