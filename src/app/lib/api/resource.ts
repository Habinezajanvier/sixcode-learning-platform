import axiosInstance from "./axios";
import type { RequestOptions } from "./request";

/** Create, update and delete for one backend collection; reads live with each domain. */
export function resource<TEntity, TCreate, TUpdate = Partial<TCreate>>(
  url: string,
) {
  return {
    create: async (
      body: TCreate,
      options: RequestOptions = {},
    ): Promise<ServerResponse<TEntity>> => {
      const { data } = await axiosInstance.post<ServerResponse<TEntity>>(
        url,
        body,
        options,
      );
      return data;
    },
    update: async (
      id: string,
      body: TUpdate,
      options: RequestOptions = {},
    ): Promise<ServerResponse<TEntity>> => {
      const { data } = await axiosInstance.patch<ServerResponse<TEntity>>(
        `${url}/${id}`,
        body,
        options,
      );
      return data;
    },
    /** Deletes it; the backend cascades or refuses as its relations decide. */
    remove: async (id: string, options: RequestOptions = {}): Promise<void> => {
      await axiosInstance.delete(`${url}/${id}`, options);
    },
  };
}
