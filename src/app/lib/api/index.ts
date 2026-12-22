import authApi from "./features/auth.api";
import learningApi from "./features/learning.api";

class Api {
  auth = authApi;
  learning = learningApi;
}

export default new Api();
