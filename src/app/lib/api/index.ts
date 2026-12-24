import authApi from "./features/auth.api";
import dashboardApi from "./features/dashboard.api";
import filesApi from "./features/files.api";
import learningApi from "./features/learning.api";
import progressApi from "./features/progress.api";

class Api {
  auth = authApi;
  dashboard = dashboardApi;
  files = filesApi;
  learning = learningApi;
  progress = progressApi;
}

export default new Api();
