import { describeDataCases } from '../helpers/data-test-runner';

/** Case USER-FAV-* — lưu/bỏ lưu tin đăng yêu thích và chặn khi chưa đăng nhập. */
describeDataCases({
  suite: 'user-favorites',
  files: ['user/user-favorites.json'],
});
