const ACTION_ROLES = [
  {
    name: 'role',
    actions: ['role:create', 'role:read', 'role:update', 'role:delete'],
  },
  {
    name: 'user',
    actions: ['user:create', 'user:read', 'user:update', 'user:delete'],
  },
  {
    name: 'category',
    actions: [
      'category:create',
      'category:read',
      'category:update',
      'category:delete',
    ],
  },
  {
    name: 'event',
    actions: ['event:create', 'event:read', 'event:update', 'event:delete'],
  },
  {
    name: 'event_category',
    actions: [
      'event_category:create',
      'event_category:read',
      'event_category:update',
      'event_category:delete',
    ],
  },
  {
    name: 'registration_event',
    actions: [
      'registration_event:create',
      'registration_event:read',
      'registration_event:update',
      'registration_event:delete',
    ],
  },
  {
    name: 'participant',
    actions: ['participant:read', 'participant:update', 'participant:delete'],
  },
  {
    name: 'assessment',
    actions: [
      'assessment:read',
      'assessment:create',
      'assessment:update',
      'assessment:delete',
      'assessment:process',
    ],
  },
  {
    name: 'log',
    actions: ['log:read'],
  },
  {
    name: 'dashboard',
    actions: ['dashboard:read'],
  },
  {
    name: 'option',
    actions: ['option:user', 'option:event', 'option:event_category'],
  },
  {
    name: 'financial',
    actions: ['financial:read', 'financial:delete'],
  },
];

export default ACTION_ROLES;
