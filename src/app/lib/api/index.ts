import authApi from "./features/auth.api";
import learningApi from "./features/learning.api";
import progressApi from "./features/progress.api";

class Api {
  auth = authApi;
  learning = learningApi;
  progress = progressApi;
}

export default new Api();
