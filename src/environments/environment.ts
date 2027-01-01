import { environment as releaseEnvironment } from './environment.production';

export const environment = {
  production: false,
  appVersion: releaseEnvironment.appVersion,
  apiBaseUrl: 'http://localhost:5096/api/',
  companyName: 'Vennila Electricals and Rewing Works',
  publicSite: {
    address: 'Op.Govt.Higher Secondary School, Theerthamalai, Harur, Dharmapuri, Tamil Nadu 606202',
    phone: '9994277980',
    email: 'vcmuruganmca@gmail.com',
    services: [
      'Electrical works',
      'Plumbing',
      'Rewiring',
      'Installation',
      'Motor winding',
      'Motor repairing',
      'Motor servicing',
      'Motor maintenance',
    ],
  },
  demoAuthEnabled: false,
  demoCredentials: {
    email: 'demo@inventra.local',
    password: 'InventraDemo!2026',
  },
};
