import { google } from 'googleapis';

let connectionSettings: any;

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=google-drive',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  const accessToken = connectionSettings?.settings?.access_token || connectionSettings.settings?.oauth?.credentials?.access_token;

  if (!connectionSettings || !accessToken) {
    throw new Error('Google Drive not connected');
  }
  return accessToken;
}

export async function getUncachableGoogleSheetClient() {
  const accessToken = await getAccessToken();

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({
    access_token: accessToken
  });

  return google.sheets({ version: 'v4', auth: oauth2Client });
}

interface TestResultRow {
  userId: string;
  email: string | null;
  name: string | null;
  createdAt: Date;
  interests: string[];
  campusType: string;
  budget: number;
  languages: string[];
  modality: string;
  learningStyle: string;
  grade: number;
}

export async function exportTestResultsToGoogleSheets(testResults: TestResultRow[]) {
  const sheets = await getUncachableGoogleSheetClient();

  // Create a new spreadsheet
  const spreadsheet = await sheets.spreadsheets.create({
    requestBody: {
      properties: {
        title: `UNISAM - Resultados de Tests - ${new Date().toLocaleDateString('es-ES')}`,
      },
      sheets: [
        {
          properties: {
            title: 'Resultados',
            gridProperties: {
              rowCount: testResults.length + 1,
              columnCount: 10,
            },
          },
        },
      ],
    },
  });

  const spreadsheetId = spreadsheet.data.spreadsheetId!;
  // Get the sheetId from the created spreadsheet
  const sheetId = spreadsheet.data.sheets![0].properties!.sheetId!;

  // Prepare header row
  const headers = [
    'Nombre de Usuario',
    'Email',
    'Fecha del Test',
    'Áreas de Interés',
    'Tipo de Campus',
    'Presupuesto Anual (€)',
    'Idiomas',
    'Modalidad de Estudio',
    'Estilo de Aprendizaje',
    'Nota Media',
  ];

  // Prepare data rows
  const rows = testResults.map(result => [
    result.name || 'Sin nombre',
    result.email || 'Sin email',
    new Date(result.createdAt).toLocaleString('es-ES'),
    Array.isArray(result.interests) ? result.interests.join(', ') : '',
    result.campusType || '',
    result.budget || '',
    Array.isArray(result.languages) ? result.languages.join(', ') : '',
    result.modality || '',
    result.learningStyle || '',
    result.grade || '',
  ]);

  // Write data to spreadsheet
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: 'Resultados!A1',
    valueInputOption: 'RAW',
    requestBody: {
      values: [headers, ...rows],
    },
  });

  // Format header row (bold with grey background)
  await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: {
      requests: [
        {
          repeatCell: {
            range: {
              sheetId: sheetId,
              startRowIndex: 0,
              endRowIndex: 1,
            },
            cell: {
              userEnteredFormat: {
                textFormat: {
                  bold: true,
                },
                backgroundColor: {
                  red: 0.9,
                  green: 0.9,
                  blue: 0.9,
                },
              },
            },
            fields: 'userEnteredFormat(textFormat,backgroundColor)',
          },
        },
      ],
    },
  });

  return {
    spreadsheetId,
    spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${spreadsheetId}`,
  };
}
