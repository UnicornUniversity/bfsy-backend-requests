# Testovací scénáře dodaného backendu

Všechny testy jsou v api.test.js a mají anglické názvy. `npm test` spustí 19 scénářů. Níže jsou odlišeny unit testy od HTTP integrace; dodané testy nenahrazují vlastní unit testy studentského React řešení.

| Scénář | Typ | Vstup/náhrada | Co se skutečně ověřuje |
|---|---|---|---|
| Přímá exportní ABL | Unit | Skutečné ABL/DAO v paměti, náhrada workeru a čekání | Role/vlastník platí bez HTTP controlleru. |
| Nezávislé DAO záznamy | Unit | Objekt změněný volajícím po načtení | Kopie nesmí měnit owner/session v uložených datech. |
| Souborová CRUD persistence | Unit úložiště | Izolovaný dočasný adresář | Vložení a editace se načtou novou instancí; smazání nezůstane. |
| Přímá request ABL | Unit | Náhrada autentizace, paměťový DAO | Viewer nevytvoří, Bob neupraví Alice, Alice vytvoří/upraví. |
| Chyba zápisu | Unit úložiště | Nezapisovatelná cesta přes soubor místo adresáře | Po chybě insert/update/delete není v paměti falešně potvrzená změna. |
| Relace | HTTP integrace | Skutečný lokální server a řízený čas | Login/me/logout, neplatný a expirovaný token. |
| Soukromé exporty | HTTP integrace | Alice/Bob | Cizí seznam/detail/CSV není zpřístupněn. |
| Viewer | HTTP integrace | Viewer token, přímé POST | Zákaz role i bez UI, vlastní čtení zůstává. |
| Worker | HTTP integrace | Krátké řízené zpracování | Dokončení bez pollingu, obsah CSV podle vlastníka/filtru. |
| Chybové scénáře | HTTP integrace | Failed/network/slow | Stavová vs transportní chyba, prodleva a validace. |
| Logout během čtení | HTTP integrace | Odhlášení během pomalé odpovědi | Žádná soukromá data po revokaci. |
| CORS | HTTP integrace | Lokální a vzdálený Origin | Lokální přístup, Authorization a žádné povolení cizího originu. |
| Chráněné routy | HTTP integrace | Chybějící token a vadný JSON | 401 před parsováním těla/controllerem. |
| Role před parserem | HTTP integrace | Viewer a vadný JSON | 403, session zůstává platná. |
| JSON parser | HTTP integrace | Vadný a nadlimitní JSON | Stabilní 400/INVALID_INPUT bez HTML/stacku. |
| Schémata | HTTP integrace | Typy, délky, extras, prázdné tělo, charset | 400/415, žádné přihlašovací hodnoty v chybě. |
| Swagger | HTTP integrace + kontrola kontraktu | OpenAPI/HTML/asset a skutečný login | 13 dokumentovaných operací, request schéma stejné jako runtime, session odpovídá response schématu. |
| Celý CRUD | HTTP integrace | Alice/Bob/viewer | Vytvoření/detail/seznam/editace/mazání, vlastník a role. |
| Neplatný PATCH | HTTP integrace | Prázdný, dlouhý nebo nepovolený vstup | Neplatná změna nemění původní záznam. |

HTTP testy používají createServer na dočasném portu, ne hostované školní API. Unit testy souborového DAO mají vlastní adresář a nezasahují do uživatelských runtime dat. Rozsah a náhrady slouží jako ukázka pro návrh vlastních frontendových unit scénářů.
