import authApi from "./features/auth.api";
import contestsApi from "./features/contests.api";
import dashboardApi from "./features/dashboard.api";
import filesApi from "./features/files.api";
import learningApi from "./features/learning.api";
import progressApi from "./features/progress.api";
import submissionsApi from "./features/submissions.api";

class Api {
  auth = authApi;
  contests = contestsApi;
  dashboard = dashboardApi;
  files = filesApi;
  learning = learningApi;
  progress = progressApi;
  submissions = submissionsApi;
}

export default new Api();
