# Architektura dodaného workshopového backendu

Express.js aplikace má samostatné Endpoint → Controller → ABL → DAO. composition.js pouze propojuje závislosti a vytváří vlastní instanci každého endpointu. Veřejné jsou login/health/Swagger/OpenAPI; doménové routy chrání AuthMiddleware, zápisy navíc role editor.

CRUD /requests má ListRequestsEndpoint, GetRequestEndpoint, CreateRequestEndpoint, UpdateRequestEndpoint a DeleteRequestEndpoint, každý ve vlastním souboru se svým controllerem, ABL, validačním objektem a dokumentací. API hlídá JSON/type/query/params, controller převádí DTO a chyby, ABL určuje roli/vlastníka a aplikační operaci, RequestDao ukládá data. Middleware není jediným místem autorizace: ABL ji vynucuje i při přímém volání.

```mermaid
flowchart LR
  UI[React app] --> API[Express endpoint and middleware]
  API --> C[Endpoint controller]
  C --> A[Endpoint ABL]
  A --> S[SessionGuard and RequestAccess]
  A --> D[RequestDao]
  D --> F[JSON fixture / runtime file]
```

Vytvoření: CreateRequestEndpoint autentizuje/ověří editor → parser/validateRequest → CreateRequestController → CreateRequestAbl ověří roli a data → DAO přidá id/owner a uloží → controller vydá pouze id/title/description/status a 201. Aktualizace nejdříve ověří vlastnictví a validuje neprázdnou změnu. Mazání vrátí 204, další čtení shodnou 404 jako cizí záznam.

Při npm start jsou změny v data/runtime/requests.json. Zápis nejdříve připraví nový obsah, uloží do dočasného souboru, přejmenuje jej a až pak změní stav DAO; neúspěšný zápis nezmění záznam v paměti. Běží jedna lokální instance, není implementováno distribuované zamykání ani více procesů nad stejným souborem. V testech je DAO v paměti nebo v izolovaném dočasném adresáři.

Sessions jsou v paměti, mají 15minutovou platnost a logout je revokuje. Hesla fiktivních účtů jsou scrypt hashe ve fixture users.json. Identitu/role určuje serverová session. OwnerId/role v klientském těle jsou zakázané. CORS dovoluje lokální frontend; token se neposílá v URL.

Starší exportní endpointy jsou zachovány jen jako kompatibilní příklad a mimo rozsah CRUD workshopu. Unit a HTTP scénáře popisuje unit-test-scenarios.md; hlavní testy spouští npm test.
