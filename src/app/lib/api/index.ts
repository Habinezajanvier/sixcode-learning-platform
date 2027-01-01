import authApi from "./features/auth.api";
import contentApi from "./features/content.api";
import contestManagementApi from "./features/contestManagement.api";
import contestsApi from "./features/contests.api";
import dashboardApi from "./features/dashboard.api";
import filesApi from "./features/files.api";
import learningApi from "./features/learning.api";
import profilesApi from "./features/profiles.api";
import progressApi from "./features/progress.api";
import submissionsApi from "./features/submissions.api";

class Api {
  auth = authApi;
  content = contentApi;
  contestManagement = contestManagementApi;
  contests = contestsApi;
  dashboard = dashboardApi;
  files = filesApi;
  learning = learningApi;
  profiles = profilesApi;
  progress = progressApi;
  submissions = submissionsApi;
}

export default new Api();
