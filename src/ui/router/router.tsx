import { createRouter } from '@solidjs/router';
import { ProjectPage } from '../root/project_page';
import { LandingPage } from '../root/landing';

export const Router = createRouter({
  routes: [
    { path: '/', component: LandingPage },
    { path: '/project/:id', component: ProjectPage },
  ],
});
