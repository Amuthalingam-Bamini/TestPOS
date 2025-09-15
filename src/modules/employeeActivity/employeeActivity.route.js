import {
    getAllActivities,
    //getActivitiesByEmployee
  } from './employeeActivity.controller.js';
  
  export default async function activityRoutes(server) {
    const auth = [server.authenticate, server.isAdmin];
  
    // ✅ CORRECT: wrap handlers inside an options object
    server.get('/activity', {
      preHandler: auth,
      handler: getAllActivities,
    });
  
    // server.get('/api/activity/:employeeId', {
    //   preHandler: auth,
    //   handler: getActivitiesByEmployee,
    // });
  }
  