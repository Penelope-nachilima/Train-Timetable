# ZRL Timetable API

ASP.NET Core Web API for reading the SQL Server `Master_Timetable` table.

## Run

From this folder:

```powershell
dotnet restore
dotnet run --urls "http://127.0.0.1:8010"
```

Then open:

```text
http://127.0.0.1:8010/swagger
```

## Endpoints

Check API health:

```text
GET http://127.0.0.1:8010/api/health
```

List trains:

```text
GET http://127.0.0.1:8010/api/timetable/trains
```

Get one train timetable:

```text
GET http://127.0.0.1:8010/api/timetable/01DN
```

Other examples:

```text
GET http://127.0.0.1:8010/api/timetable/21
GET http://127.0.0.1:8010/api/timetable/02UP
```

## SQL Server Connection

The connection string is in `appsettings.json`:

```json
"Server=localhost;Database=ZRL_TrainTimetable;Trusted_Connection=True;TrustServerCertificate=True;"
```

If your SQL Server instance is named, change `Server=localhost` to something like:

```text
Server=localhost\SQLEXPRESS
```
