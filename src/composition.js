import { fileURLToPath } from 'node:url';
import { RequestAccess } from './abl/shared/request-access.js';
import { ListRequestsEndpoint } from './api/endpoints/list-requests-endpoint.js';
import { ListRequestsController } from './controller/requests/list-requests-controller.js';
import { ListRequestsAbl } from './abl/requests/list-requests-abl.js';
import { GetRequestEndpoint } from './api/endpoints/get-request-endpoint.js';
import { GetRequestController } from './controller/requests/get-request-controller.js';
import { GetRequestAbl } from './abl/requests/get-request-abl.js';
import { CreateRequestEndpoint } from './api/endpoints/create-request-endpoint.js';
import { CreateRequestController } from './controller/requests/create-request-controller.js';
import { CreateRequestAbl } from './abl/requests/create-request-abl.js';
import { UpdateRequestEndpoint } from './api/endpoints/update-request-endpoint.js';
import { UpdateRequestController } from './controller/requests/update-request-controller.js';
import { UpdateRequestAbl } from './abl/requests/update-request-abl.js';
import { DeleteRequestEndpoint } from './api/endpoints/delete-request-endpoint.js';
import { DeleteRequestController } from './controller/requests/delete-request-controller.js';
import { DeleteRequestAbl } from './abl/requests/delete-request-abl.js';
import { createUserDao } from './dao/user-dao.js';
import { createSessionDao } from './dao/session-dao.js';
import { createExportDao } from './dao/export-dao.js';
import { createRequestDao } from './dao/request-dao.js';
import { SessionGuard } from './abl/shared/session-guard.js';
import { ExportAccess } from './abl/shared/export-access.js';
import { LoginAbl } from './abl/auth/login-abl.js';
import { GetCurrentUserAbl } from './abl/auth/get-current-user-abl.js';
import { LogoutAbl } from './abl/auth/logout-abl.js';
import { CreateExportAbl } from './abl/exports/create-export-abl.js';
import { ListExportsAbl } from './abl/exports/list-exports-abl.js';
import { GetExportAbl } from './abl/exports/get-export-abl.js';
import { DownloadExportAbl } from './abl/exports/download-export-abl.js';
import { ExportWorkerAbl } from './abl/export-worker-abl.js';
import { GetHealthAbl } from './abl/get-health-abl.js';
import { LoginController } from './controller/auth/login-controller.js';
import { GetCurrentUserController } from './controller/auth/get-current-user-controller.js';
import { LogoutController } from './controller/auth/logout-controller.js';
import { CreateExportController } from './controller/exports/create-export-controller.js';
import { ListExportsController } from './controller/exports/list-exports-controller.js';
import { GetExportController } from './controller/exports/get-export-controller.js';
import { DownloadExportController } from './controller/exports/download-export-controller.js';
import { GetHealthController } from './controller/get-health-controller.js';
import { createExportWorker } from './infrastructure/export-worker.js';
import { AuthMiddleware } from './api/middleware/auth-middleware.js';
import { GetHealthEndpoint } from './api/endpoints/get-health-endpoint.js';
import { LoginEndpoint } from './api/endpoints/login-endpoint.js';
import { GetCurrentUserEndpoint } from './api/endpoints/get-current-user-endpoint.js';
import { LogoutEndpoint } from './api/endpoints/logout-endpoint.js';
import { ListExportsEndpoint } from './api/endpoints/list-exports-endpoint.js';
import { CreateExportEndpoint } from './api/endpoints/create-export-endpoint.js';
import { GetExportEndpoint } from './api/endpoints/get-export-endpoint.js';
import { DownloadExportEndpoint } from './api/endpoints/download-export-endpoint.js';
import { createApi } from './api/router.js';

// Dependency construction is isolated here; controllers and ABL classes expose operations.
export function compose(options = {}) {
  const users = createUserDao();
  const sessions = createSessionDao();
  const exports = createExportDao();
  const requests = createRequestDao({ storagePath: options.persistRequests ? fileURLToPath(new URL('../data/runtime/requests.json', import.meta.url)) : null });

  const sessionGuard = new SessionGuard({ users, sessions, now: options.now });
  const requestAccess = new RequestAccess(sessionGuard, requests);
  const authenticate = token => sessionGuard.authenticate(token);
  const access = new ExportAccess({ auth: sessionGuard, exports });
  const getOwnedExport = (token, id) => access.getOwnedExport(token, id);
  const worker = createExportWorker(options);
  worker.connect(new ExportWorkerAbl({ exports, requests }));

  const getHealthController = new GetHealthController(new GetHealthAbl());
  const loginController = new LoginController(new LoginAbl({ users, sessions, now: options.now, sessionTtlMs: options.sessionTtlMs }));
  const getCurrentUserController = new GetCurrentUserController(new GetCurrentUserAbl({ authenticate }));
  const logoutController = new LogoutController(new LogoutAbl({ authenticate, sessions }));
  const listExportsController = new ListExportsController(new ListExportsAbl({ auth: sessionGuard, exports }));
  const createExportController = new CreateExportController(new CreateExportAbl({ auth: sessionGuard, exports, worker }));
  const getExportController = new GetExportController(new GetExportAbl({ getOwnedExport, exports, wait: ms => new Promise(resolve => setTimeout(resolve, ms)), readDelayMs: options.readDelayMs, slowReadMs: options.slowReadMs }));
  const downloadExportController = new DownloadExportController(new DownloadExportAbl({ getOwnedExport }));
  const listRequestsController = new ListRequestsController(new ListRequestsAbl(sessionGuard, requests, requestAccess));
  const getRequestController = new GetRequestController(new GetRequestAbl(sessionGuard, requests, requestAccess));
  const createRequestController = new CreateRequestController(new CreateRequestAbl(sessionGuard, requests, requestAccess));
  const updateRequestController = new UpdateRequestController(new UpdateRequestAbl(sessionGuard, requests, requestAccess));
  const deleteRequestController = new DeleteRequestController(new DeleteRequestAbl(sessionGuard, requests, requestAccess));
  const endpoints = [
    new ListRequestsEndpoint(listRequestsController),
    new GetRequestEndpoint(getRequestController),
    new CreateRequestEndpoint(createRequestController),
    new UpdateRequestEndpoint(updateRequestController),
    new DeleteRequestEndpoint(deleteRequestController),
    new GetHealthEndpoint(getHealthController),
    new LoginEndpoint(loginController),
    new GetCurrentUserEndpoint(getCurrentUserController),
    new LogoutEndpoint(logoutController),
    new ListExportsEndpoint(listExportsController),
    new CreateExportEndpoint(createExportController),
    new GetExportEndpoint(getExportController),
    new DownloadExportEndpoint(downloadExportController)
  ];
  const api = createApi({ endpoints, authMiddleware: new AuthMiddleware(sessionGuard) });
  return { api, dispose: () => worker.dispose() };
}
