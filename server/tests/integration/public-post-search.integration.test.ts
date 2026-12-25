import { describeDataCases } from '../helpers/data-test-runner';

/** Case PUBLIC-POST-* và PUBLIC-POST-BVA/RBVA-* — tìm kiếm tin đăng công khai. */
describeDataCases({
  suite: 'public-post-search',
  files: ['public/post-search.json', 'public/post-search-bva.json'],
});
