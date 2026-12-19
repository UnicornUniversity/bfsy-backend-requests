import express from 'express';

export function createRoutes({ endpoints, authMiddleware }) {
  const router = express.Router();
  for (const endpoint of endpoints) endpoint.register(router, authMiddleware);
  router.use(authMiddleware.requireAuthentication.bind(authMiddleware), (req, res) => res.status(404).json({ errorCode: 'NOT_FOUND' }));
  return router;
}
