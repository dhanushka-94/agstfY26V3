<?php
// Include session check
require_once 'check_session.php';

// Include database configuration
require_once 'config.php';

// Include the API URL helper
require_once 'api_url_helper.php';

// Set content to always show (removed passcode protection)
$showContent = true;

// Use the helper functions for URL generation
$baseUrl = getBaseUrl();
$apiBaseUrl = getApiBaseUrl();
$contactsApiUrl = getApiUrl('contacts.php');
$referencesApiUrl = getApiUrl('references.php');
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>API Documentation - Agri Staff Bulk Data Feeder</title>
    <!-- Favicons -->
    <link rel="icon" href="favicon.ico" sizes="any">
    <link rel="icon" href="assets/img/favicon.png" type="image/png">
    <meta name="theme-color" content="#2e7d32">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.8.1/font/bootstrap-icons.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/prism/1.24.1/themes/prism.min.css">
    <style>
        :root {
            --primary-color: #2e7d32;
            --secondary-color: #388e3c;
            --accent-color: #81c784;
            --light-bg: #f1f8e9;
            --dark-text: #212121;
            --light-text: #f5f5f5;
            --card-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        
        body {
            padding: 0;
            margin: 0;
            background-color: #f8f9fa;
            color: var(--dark-text);
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }
        
        .navbar {
            background-color: var(--primary-color);
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
            padding: 0.8rem 1rem;
        }
        
        .navbar-brand {
            font-weight: 600;
            font-size: 1.4rem;
            color: var(--light-text);
        }
        
        .main-container {
            padding: 2rem;
            max-width: 1200px;
            margin: 0 auto;
        }
        
        .card {
            border: none;
            border-radius: 10px;
            box-shadow: var(--card-shadow);
            margin-bottom: 1.5rem;
            overflow: hidden;
        }
        
        .card-header {
            background-color: var(--primary-color);
            color: var(--light-text);
            font-weight: 600;
            padding: 1rem;
            border-bottom: none;
        }
        
        .card-body {
            padding: 1.5rem;
            background-color: white;
        }
        
        .footer {
            text-align: center;
            padding: 1.5rem;
            margin-top: 2rem;
            color: #6c757d;
            border-top: 1px solid #dee2e6;
        }
        
        .endpoint {
            border-left: 4px solid var(--primary-color);
            padding: 1rem;
            margin-bottom: 1rem;
            background-color: #f8f9fa;
            border-radius: 4px;
        }
        
        .endpoint-header {
            display: flex;
            align-items: center;
            margin-bottom: 1rem;
        }
        
        .method {
            padding: 0.25rem 0.5rem;
            border-radius: 4px;
            font-weight: 600;
            margin-right: 1rem;
        }
        
        .method-get {
            background-color: #e3f2fd;
            color: #1976d2;
        }
        
        .method-post {
            background-color: #e8f5e9;
            color: #2e7d32;
        }
        
        .method-put {
            background-color: #fff3e0;
            color: #f57c00;
        }
        
        .method-delete {
            background-color: #ffebee;
            color: #d32f2f;
        }
        
        .endpoint-path {
            font-family: monospace;
            font-size: 1.1rem;
            color: var(--dark-text);
        }
        
        .parameter-table {
            width: 100%;
            border-collapse: collapse;
            margin: 1rem 0;
        }
        
        .parameter-table th,
        .parameter-table td {
            padding: 0.75rem;
            border: 1px solid #dee2e6;
            text-align: left;
        }
        
        .parameter-table th {
            background-color: #f8f9fa;
            font-weight: 600;
        }
        
        .code-block {
            background-color: #f8f9fa;
            padding: 1rem;
            border-radius: 4px;
            margin: 1rem 0;
            overflow-x: auto;
        }
        
        .response-example {
            background-color: #f8f9fa;
            padding: 1rem;
            border-radius: 4px;
            margin: 1rem 0;
            overflow-x: auto;
        }
        
        .nav-tabs .nav-link {
            color: var(--primary-color);
            border: none;
            padding: 0.5rem 1rem;
            margin-right: 0.5rem;
        }
        
        .nav-tabs .nav-link.active {
            color: var(--primary-color);
            border-bottom: 2px solid var(--primary-color);
            background: none;
        }
        
        .error-code {
            display: inline-block;
            padding: 0.25rem 0.5rem;
            background-color: #ffebee;
            color: #d32f2f;
            border-radius: 4px;
            font-size: 0.9rem;
            margin: 0.25rem;
        }
    </style>
</head>
<body>
    <?php 
    // Include the navigation template
    require_once 'nav_template.php'; 
    ?>
    
    <div class="main-container">
        <div class="row justify-content-center">
            <div class="col-md-10">
                <h1 class="mb-4">API Documentation</h1>
                
                <!-- API Documentation Content -->
                <div class="card mb-4">
                    <div class="card-header">
                        <h5>Introduction</h5>
                    </div>
                    <div class="card-body">
                        <div class="alert alert-info">
                            <i class="bi bi-info-circle-fill me-2"></i>
                            This API provides programmatic access to the Agri Staff Bulk Data Feeder application. All endpoints require authentication using an API key.
                        </div>
                        
                        <div class="card mb-4">
                            <div class="card-header">
                                <h3 class="mb-0"><i class="bi bi-shield-lock me-2"></i>Authentication</h3>
                            </div>
                            <div class="card-body">
                                <p>All API requests require a security token for authentication. The token must be included as a URL parameter with every request.</p>
                                
                                <h5 class="mt-3">Security Token</h5>
                                <p>Include the following token parameter with every API request:</p>
                                <div class="code-block">
token=6DHanushKABaNdARa802
                                </div>
                                
                                <h5 class="mt-3">Example URL with Token</h5>
                                <div class="code-block">
<?php echo htmlspecialchars($apiBaseUrl); ?>/contacts.php?token=6DHanushKABaNdARa802&page=1&per_page=10
                                </div>
                                
                                <div class="alert alert-warning mt-3">
                                    <i class="bi bi-exclamation-triangle me-2"></i>
                                    <strong>Important:</strong> Requests without a valid token will be rejected with a 401 Unauthorized response.
                                </div>
                            </div>
                        </div>
                        
                        <h3 class="mt-4">Base URL</h3>
                        <p>All API endpoints should be accessed using the following base URL:</p>
                        <div class="code-block">
                            <pre><code><?php echo htmlspecialchars($apiBaseUrl); ?></code></pre>
                        </div>
                        <p>For example, to access the contacts endpoint, the complete URL would be:</p>
                        <div class="code-block">
                            <pre><code><?php echo htmlspecialchars($apiBaseUrl); ?>/contacts.php</code></pre>
                        </div>
                        
                        <h3 class="mt-4">Available Endpoints</h3>
                        
                        <p>The following GET endpoints are available:</p>
                        <ul>
                            <li><code>/api/contacts.php</code> - Retrieve contact information with filtering and pagination</li>
                            <li><code>/api/versions.php</code> - Access version snapshot data</li>
                            <li><code>/api/references.php</code> - Retrieve reference table data</li>
                        </ul>
                        
                        <!-- Contacts API -->
                        <div class="endpoint">
                            <div class="endpoint-header">
                                <span class="method method-get">GET</span>
                                <span class="endpoint-path">/api/contacts.php</span>
                            </div>
                            <p>Retrieves contact information with filtering and pagination options.</p>
                            
                            <div class="alert alert-info">
                                <strong>Display IDs:</strong> Each reference field now includes a <code>display_id</code> property, which provides a sequential, user-friendly identifier that is separate from the internal database ID. These display IDs can be used for more intuitive presentation to end users.
                            </div>
                            
                            <h5>Query Parameters</h5>
                            <table class="parameter-table">
                                <tr>
                                    <th>Parameter</th>
                                    <th>Type</th>
                                    <th>Required</th>
                                    <th>Description</th>
                                </tr>
                                <tr>
                                    <td>token</td>
                                    <td>string</td>
                                    <td>Yes</td>
                                    <td>Authentication token: <code>6DHanushKABaNdARa802</code></td>
                                </tr>
                                <tr>
                                    <td>page</td>
                                    <td>integer</td>
                                    <td>No</td>
                                    <td>Page number for pagination (default: 1)</td>
                                </tr>
                                <tr>
                                    <td>per_page</td>
                                    <td>integer</td>
                                    <td>No</td>
                                    <td>Number of records per page (default: 50)</td>
                                </tr>
                                <tr>
                                    <td>search</td>
                                    <td>string</td>
                                    <td>No</td>
                                    <td>Search term to filter contacts</td>
                                </tr>
                                <tr>
                                    <td>sort_by</td>
                                    <td>string</td>
                                    <td>No</td>
                                    <td>Field to sort by (options: id, name, display_index, created_at; default: name)</td>
                                </tr>
                                <tr>
                                    <td>sort_order</td>
                                    <td>string</td>
                                    <td>No</td>
                                    <td>Sort order (default: ASC)</td>
                                </tr>
                            </table>
                            
                            <h5>Example Request</h5>
                            <div class="code-block">
                                <pre><code>GET <?php echo htmlspecialchars($apiBaseUrl); ?>/contacts.php?token=6DHanushKABaNdARa802&page=1&per_page=50&search=john&sort_by=fullName&sort_order=ASC</code></pre>
                            </div>
                            
                            <h5>Example Response</h5>
                            <div class="response-example">
                                <pre><code>{
  "status": "success",
  "data": {
    "contacts": [
      {
        "id": 1,
        "fullName": "John Doe",
        "title": {
          "id": 1,
          "display_id": 1,
          "name": "Dr."
        },
        "designation": {
          "id": 2,
          "display_id": 1,
          "name": "Senior Researcher"
        },
        "department": {
          "id": 3,
          "display_id": 1,
          "name": "Department of Agriculture"
        },
        "institute": {
          "id": 4,
          "display_id": 1,
          "name": "Central Research Institute"
        },
        "regional_station": {
          "id": 5,
          "display_id": 1,
          "name": "Main Station"
        },
        "unit": {
          "id": 6,
          "display_id": 1,
          "name": "Research Unit"
        },
        "mobile": {
          "mobileNo1": "+1234567890",
          "mobileNo2": "+1234567891",
          "whatsAppNo": "+1234567892"
        },
        "office": {
          "officeNo1": "+1234567893",
          "officeNo2": "+1234567894"
        },
        "fax": {
          "faxNo1": "+1234567895",
          "faxNo2": "+1234567896"
        },
        "email": {
          "personalEmail": "john.doe@example.com",
          "officialEmail": "john.doe@agri.gov"
        },
        "address": "123 Research Street",
        "description": "Senior researcher in agricultural studies",
        "contactType": {
          "id": 7,
          "display_id": 1,
          "name": "Staff"
        },
        "contactStatus": {
          "id": 8,
          "display_id": 1,
          "name": "Active"
        },
        "created_at": "2023-01-01 12:00:00"
      }
    ]
  },
  "meta": {
    "total_records": 100,
    "page": 1,
    "per_page": 50,
    "total_pages": 2
  }
}</code></pre>
                            </div>
                        </div>
                        
                        <!-- Versions API -->
                        <div class="endpoint">
                            <div class="endpoint-header">
                                <span class="method method-get">GET</span>
                                <span class="endpoint-path">/api/versions.php</span>
                            </div>
                            <p>Retrieves version snapshot data with filtering and pagination options.</p>
                            
                            <h5>Authentication</h5>
                            <p>All requests to the versions API require authentication using a security token:</p>
                            <table class="parameter-table">
                                <tr>
                                    <th>Parameter</th>
                                    <th>Type</th>
                                    <th>Required</th>
                                    <th>Description</th>
                                </tr>
                                <tr>
                                    <td>token</td>
                                    <td>string</td>
                                    <td>Yes</td>
                                    <td>Authentication token: <code>6DHanushKABaNdARa802</code></td>
                                </tr>
                            </table>
                            
                            <h5>Query Parameters for All Snapshots</h5>
                            <table class="parameter-table">
                                <tr>
                                    <th>Parameter</th>
                                    <th>Type</th>
                                    <th>Required</th>
                                    <th>Description</th>
                                </tr>
                                <tr>
                                    <td>page</td>
                                    <td>integer</td>
                                    <td>No</td>
                                    <td>Page number for pagination (default: 1)</td>
                                </tr>
                                <tr>
                                    <td>limit</td>
                                    <td>integer</td>
                                    <td>No</td>
                                    <td>Number of records per page (default: 20, max: 100)</td>
                                </tr>
                                <tr>
                                    <td>type</td>
                                    <td>string</td>
                                    <td>No</td>
                                    <td>Filter by snapshot type: 'full', 'contacts', or 'references'</td>
                                </tr>
                                <tr>
                                    <td>status</td>
                                    <td>string</td>
                                    <td>No</td>
                                    <td>Filter by status: 'completed', 'in_progress', or 'failed'</td>
                                </tr>
                            </table>
                            
                            <h5>Specific Snapshot Query</h5>
                            <table class="parameter-table">
                                <tr>
                                    <th>Parameter</th>
                                    <th>Type</th>
                                    <th>Required</th>
                                    <th>Description</th>
                                </tr>
                                <tr>
                                    <td>id</td>
                                    <td>integer</td>
                                    <td>Yes</td>
                                    <td>The specific snapshot ID to retrieve</td>
                                </tr>
                            </table>
                            
                            <h5>Example Request - List All Snapshots</h5>
                            <div class="code-block">
                                <pre><code>GET <?php echo htmlspecialchars($apiBaseUrl); ?>/versions.php?token=6DHanushKABaNdARa802&page=1&limit=20</code></pre>
                            </div>
                            
                            <h5>Example Response - List All Snapshots</h5>
                            <div class="response-example">
                                <pre><code>{
  "status": "success",
  "timestamp": "2024-03-18 14:30:45",
  "data": [
    {
      "id": 3,
      "version_name": "v1.2",
      "version_description": "March monthly backup",
      "created_by": 1,
      "created_at": "2024-03-15 09:30:00",
      "snapshot_type": "full",
      "status": "completed",
      "contacts_count": 250,
      "references_count": 45,
      "username": "admin"
    },
    {
      "id": 2,
      "version_name": "v1.1",
      "version_description": "February monthly backup",
      "created_by": 1,
      "created_at": "2024-02-15 09:25:00",
      "snapshot_type": "full",
      "status": "completed",
      "contacts_count": 220,
      "references_count": 40,
      "username": "admin"
    }
  ],
  "meta": {
    "type": "snapshots_list",
    "pagination": {
      "total_items": 3,
      "total_pages": 1,
      "current_page": 1,
      "limit": 20
    }
  }
}</code></pre>
                            </div>
                            
                            <h5>Example Request - Get Specific Snapshot</h5>
                            <div class="code-block">
                                <pre><code>GET <?php echo htmlspecialchars($apiBaseUrl); ?>/versions.php?token=6DHanushKABaNdARa802&id=3</code></pre>
                            </div>
                            
                            <h5>Example Response - Specific Snapshot</h5>
                            <div class="response-example">
                                <pre><code>{
  "status": "success",
  "timestamp": "2024-03-18 14:32:10",
  "data": {
    "id": 3,
    "version_name": "v1.2",
    "version_description": "March monthly backup",
    "created_by": 1,
    "created_at": "2024-03-15 09:30:00",
    "snapshot_type": "full",
    "status": "completed",
    "contacts_count": 250,
    "references_count": 45,
    "username": "admin"
  },
  "meta": {
    "type": "snapshot_details"
  }
}</code></pre>
                            </div>
                        </div>
                        
                        <!-- References API -->
                        <div class="endpoint">
                            <div class="endpoint-header">
                                <span class="method method-get">GET</span>
                                <span class="endpoint-path">/api/references.php</span>
                            </div>
                            <p>Retrieves reference data from all reference tables or a specific table.</p>
                            
                            <div class="alert alert-info">
                                <strong>Display IDs:</strong> Reference items now include a <code>display_index</code> field that provides a sequential, user-friendly identifier. This is separate from the internal database ID and can be used for presentation to end users or for sorting. You can sort results by this field using <code>sort_by=display_index</code>.
                            </div>
                            
                            <h5>Query Parameters</h5>
                            <table class="parameter-table">
                                <tr>
                                    <th>Parameter</th>
                                    <th>Type</th>
                                    <th>Required</th>
                                    <th>Description</th>
                                </tr>
                                <tr>
                                    <td>token</td>
                                    <td>string</td>
                                    <td>Yes</td>
                                    <td>Authentication token: <code>6DHanushKABaNdARa802</code></td>
                                </tr>
                                <tr>
                                    <td>table</td>
                                    <td>string</td>
                                    <td>No</td>
                                    <td>Reference table name (e.g., titles, designations)</td>
                                </tr>
                                <tr>
                                    <td>id</td>
                                    <td>integer</td>
                                    <td>No</td>
                                    <td>ID of a specific reference item to retrieve</td>
                                </tr>
                                <tr>
                                    <td>page</td>
                                    <td>integer</td>
                                    <td>No</td>
                                    <td>Page number for pagination (default: 1)</td>
                                </tr>
                                <tr>
                                    <td>per_page</td>
                                    <td>integer</td>
                                    <td>No</td>
                                    <td>Number of records per page (default: 50)</td>
                                </tr>
                                <tr>
                                    <td>search</td>
                                    <td>string</td>
                                    <td>No</td>
                                    <td>Search term to filter reference items</td>
                                </tr>
                                <tr>
                                    <td>sort_by</td>
                                    <td>string</td>
                                    <td>No</td>
                                    <td>Field to sort by (options: id, name, display_index, created_at; default: name)</td>
                                </tr>
                                <tr>
                                    <td>sort_order</td>
                                    <td>string</td>
                                    <td>No</td>
                                    <td>Sort order (default: ASC)</td>
                                </tr>
                            </table>
                            
                            <h5>Example Requests</h5>
                            <div class="code-block">
# Get all reference tables with counts
<?php echo htmlspecialchars($apiBaseUrl); ?>/references.php?token=6DHanushKABaNdARa802

# Get all items from a specific table
<?php echo htmlspecialchars($apiBaseUrl); ?>/references.php?token=6DHanushKABaNdARa802&table=departments

# Get a specific item by ID
<?php echo htmlspecialchars($apiBaseUrl); ?>/references.php?token=6DHanushKABaNdARa802&table=departments&id=1

# Search in a specific table
<?php echo htmlspecialchars($apiBaseUrl); ?>/references.php?token=6DHanushKABaNdARa802&table=departments&search=research

# Sort by display_index in descending order
<?php echo htmlspecialchars($apiBaseUrl); ?>/references.php?token=6DHanushKABaNdARa802&table=departments&sort_by=display_index&sort_order=DESC
                            </div>
                            
                            <h5>Example Response</h5>
                            <div class="response-example">
                                <pre><code>{
  "status": "success",
  "timestamp": "2023-08-15 14:35:27",
  "data": [
    {
      "id": 1,
      "display_index": 1,
      "name": "Department of Agriculture",
      "created_at": "2023-01-01 00:00:00"
    },
    {
      "id": 2,
      "display_index": 2,
      "name": "Department of Agrarian Development",
      "created_at": "2023-01-01 00:00:00"
    },
    {
      "id": 3,
      "display_index": 3,
      "name": "Department of Export Agriculture",
      "created_at": "2023-01-01 00:00:00"
    },
    // More departments...
  ],
  "meta": {
    "table": "departments",
    "display_name": "Departments",
    "total": 15,
    "page": 1,
    "per_page": 50,
    "total_pages": 1
  }
}</code></pre>
                            </div>
                        </div>
                        
                        <h3 class="mt-4">Error Codes</h3>
                        <table class="parameter-table">
                            <tr>
                                <th>Error Code</th>
                                <th>Description</th>
                            </tr>
                            <tr>
                                <td><span class="error-code">INVALID_PARAMETERS</span></td>
                                <td>One or more parameters are invalid</td>
                            </tr>
                            <tr>
                                <td><span class="error-code">TABLE_NOT_FOUND</span></td>
                                <td>The specified reference table does not exist</td>
                            </tr>
                            <tr>
                                <td><span class="error-code">ITEM_NOT_FOUND</span></td>
                                <td>The specified reference item does not exist</td>
                            </tr>
                            <tr>
                                <td><span class="error-code">DUPLICATE_ITEMS</span></td>
                                <td>Source and target items are the same</td>
                            </tr>
                            <tr>
                                <td><span class="error-code">DATABASE_ERROR</span></td>
                                <td>An error occurred while accessing the database</td>
                            </tr>
                            <tr>
                                <td><span class="error-code">AUTHENTICATION_ERROR</span></td>
                                <td>Authentication failed</td>
                            </tr>
                            <tr>
                                <td><span class="error-code">PERMISSION_DENIED</span></td>
                                <td>User does not have permission to perform this operation</td>
                            </tr>
                        </table>
                        
                        <h3 class="mt-4">Rate Limiting</h3>
                        <p>API requests are limited to 100 requests per minute per API key. If you exceed this limit, you will receive a 429 Too Many Requests response.</p>
                        
                        <h3 class="mt-4">Example Code</h3>
                        
                        <h5>PHP</h5>
                        <div class="code-block">
                            <pre><code class="language-php"><?php
// Initialize API client
$apiUrl = '<?php echo htmlspecialchars($apiBaseUrl); ?>/reference_merge.php?token=6DHanushKABaNdARa802';
$ch = curl_init($apiUrl);

// Set cURL options
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, array(
    'Content-Type: application/json'
));
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));

// Execute cURL request
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

// Close cURL session
curl_close($ch);

// Process response
if ($httpCode === 200) {
    $result = json_decode($response, true);
    echo "Merge successful! {$result['data']['affected_contacts']} contacts updated.";
} else {
    $error = json_decode($response, true);
    echo "Error: {$error['message']}";
}
?></code></pre>
                        </div>
                        
                        <h5>JavaScript</h5>
                        <div class="code-block">
                            <pre><code class="language-javascript">// Define the API URL with token
const apiUrl = '<?php echo htmlspecialchars($apiBaseUrl); ?>/reference_merge.php?token=6DHanushKABaNdARa802';

// Make API request
fetch(apiUrl, {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
})
.then(response => response.json())
.then(result => {
    if (result.status === 'success') {
        console.log(`Merge successful! ${result.data.affected_contacts} contacts updated.`);
    } else {
        console.error(`Error: ${result.message}`);
    }
})
.catch(error => {
    console.error('API request failed:', error);
});</code></pre>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Footer -->
        <div class="footer">
            <p>Developed by: Television and Farmers Broadcasting Service</p>
            <p>&copy; <?= date('Y') ?> Agri Staff Bulk Data Feeder. All rights reserved.</p>
        </div>
    </div>
    
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.24.1/prism.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.24.1/components/prism-php.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.24.1/components/prism-javascript.min.js"></script>
    
    <?php outputJsApiUrlHelper(); ?>
</body>
</html>
