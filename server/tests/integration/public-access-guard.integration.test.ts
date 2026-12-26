import { describeDataCases } from '../helpers/data-test-runner';

/** Case PUBLIC-GUARD-* — chặn truy cập route bảo vệ khi chưa đăng nhập. */
describeDataCases({
  suite: 'public-access-guard',
  files: ['public/access-guard.json'],
});
