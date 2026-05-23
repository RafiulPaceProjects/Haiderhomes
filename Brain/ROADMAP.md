# Roadmap

## Foundation

- Plasmo extension shell.
- Side panel UI.
- Mock property service.
- Normalized property profile.
- Missing-question and warning rules.
- Copyable summary output.
- Supabase Edge Function live MVP path with mock fallback.
- Compact `property_searches` persistence migration.
- Unit test files for normalization and insurance rules.
- Cached live search response shape matches fresh live responses.
- Local QA gates for typecheck, unit tests, and production extension build.
- GitHub Actions CI for typecheck, tests, and build.
- Live Supabase backend smoke-test script.

## Next

- Configure `RENTCAST_API_KEY`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` as Supabase secrets.
- Verify RentCast property lookup and AVM through `property-search`.
- Verify FEMA disaster context and USGS earthquake context through `property-search`.
- Add RCE provider integration.
- Add AI summary layer with source-aware citations.
