const LIBRARIES = ['npm', 'npm-dev', 'npm-optional', 'npm-peer', 'npm-bundled', 'core'];

module.exports = {
  forbidden: [
    {
      name: 'domain-must-be-isolated',
      comment: 'Entities must not import use cases, adapters or infrastructure.',
      severity: 'error',
      from: { path: '^src/domain' },
      to: { path: '^src/(application|adapters|infrastructure)' },
    },
    {
      name: 'domain-no-libraries',
      comment: 'Entities must not import any library or Node module.',
      severity: 'error',
      from: { path: '^src/domain' },
      to: { dependencyTypes: LIBRARIES },
    },
    {
      name: 'application-no-outer-layers',
      comment: 'Use cases must not import adapters or infrastructure.',
      severity: 'error',
      from: { path: '^src/application' },
      to: { path: '^src/(adapters|infrastructure)' },
    },
    {
      name: 'application-no-libraries',
      comment: 'Use cases must not import any library or Node module.',
      severity: 'error',
      from: { path: '^src/application' },
      to: { dependencyTypes: LIBRARIES },
    },
    {
      name: 'adapters-no-infrastructure',
      comment: 'Adapters must not import infrastructure.',
      severity: 'error',
      from: { path: '^src/adapters' },
      to: { path: '^src/infrastructure' },
    },
  ],
  options: {
    tsConfig: { fileName: 'tsconfig.json' },
    doNotFollow: { path: 'node_modules' },
  },
};
