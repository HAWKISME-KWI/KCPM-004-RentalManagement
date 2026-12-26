import { describeDataCases } from '../helpers/data-test-runner';

/** Case USER-PROFILE-* — xem/cập nhật hồ sơ cá nhân của TENANT. */
describeDataCases({
  suite: 'user-profile',
  files: ['user/user-profile.json'],
});
