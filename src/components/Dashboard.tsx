import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  AppBar,
  Toolbar,
  Tabs,
  Tab,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Chip,
  Card,
  CardContent,
} from '@mui/material';

import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Logout as LogoutIcon,
  Dashboard as DashboardIcon,
  Person as PersonIcon,
  DeviceHub as DeviceIcon,
  Group as GroupIcon,
  LocationOn as LocationIcon,
  History as AuditIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { secureAuth } from '../utils/auth';
import { apiClient } from '../utils/api';

// Entity interfaces based on the domain model
interface User {
  id?: number;
  username: string;
  email: string;
  role: 'OBSERVER' | 'OPERATOR' | 'ADMIN';
  createdAt?: string;
  updatedAt?: string;
}

interface Device {
  id?: number;
  name: string;
  type: string;
  status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE';
  userId?: number;
  groupId?: number;
  locationId?: number;
  createdAt?: string;
  updatedAt?: string;
  user?: User;
  group?: Group;
  location?: Location;
}

interface Group {
  id?: number;
  name: string;
  description: string;
  createdAt?: string;
  updatedAt?: string;
}

interface Location {
  id?: number;
  name: string;
  address: string;
  city: string;
  country: string;
  createdAt?: string;
  updatedAt?: string;
}

interface Audit {
  id?: number;
  action: string;
  details: string;
  userId?: number;
  timestamp?: string;
  user?: User;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`dashboard-tabpanel-${index}`}
      aria-labelledby={`dashboard-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `dashboard-tab-${index}`,
    'aria-controls': `dashboard-tabpanel-${index}`,
  };
}

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Entity states
  const [users, setUsers] = useState<User[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [audits, setAudits] = useState<Audit[]>([]);

  // Dialog states
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogType, setDialogType] = useState<'create' | 'edit' | 'view'>('create');
  const [selectedEntity, setSelectedEntity] = useState<any>(null);
  const [entityType, setEntityType] = useState<'user' | 'device' | 'group' | 'location' | 'audit'>('user');

  // Form states
  const [formData, setFormData] = useState<any>({});

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    setError('');
    setSuccess('');
  };

  const handleLogout = () => {
    secureAuth.clearToken();
    navigate('/login');
  };

  const loadEntities = async () => {
    setLoading(true);
    try {
      // Load all entities
      const [usersRes, devicesRes, groupsRes, locationsRes, auditsRes] = await Promise.all([
        apiClient.authenticatedRequest<User[]>('/users'),
        apiClient.authenticatedRequest<Device[]>('/devices'),
        apiClient.authenticatedRequest<Group[]>('/groups'),
        apiClient.authenticatedRequest<Location[]>('/locations'),
        apiClient.authenticatedRequest<Audit[]>('/audits'),
      ]);

      if (usersRes.data) setUsers(usersRes.data);
      if (devicesRes.data) setDevices(devicesRes.data);
      if (groupsRes.data) setGroups(groupsRes.data);
      if (locationsRes.data) setLocations(locationsRes.data);
      if (auditsRes.data) setAudits(auditsRes.data);
    } catch (error) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEntities();
  }, []);

  const handleOpenDialog = (type: 'create' | 'edit' | 'view', entity?: any, entityTypeParam?: any) => {
    setDialogType(type);
    setSelectedEntity(entity);
    setEntityType(entityTypeParam || entityType);
    setFormData(entity || {});
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedEntity(null);
    setFormData({});
  };

  const handleFormChange = (field: string, value: any) => {
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let response;
      const endpoint = `/${entityType}s`;

      if (dialogType === 'create') {
        response = await apiClient.authenticatedRequest(endpoint, {
          method: 'POST',
          body: JSON.stringify(formData),
        });
      } else if (dialogType === 'edit') {
        response = await apiClient.authenticatedRequest(`${endpoint}/${selectedEntity.id}`, {
          method: 'PUT',
          body: JSON.stringify(formData),
        });
      }

      if (response?.status === 200 || response?.status === 201) {
        setSuccess(`${entityType} ${dialogType === 'create' ? 'created' : 'updated'} successfully`);
        handleCloseDialog();
        loadEntities();
      } else {
        setError(response?.error || 'Operation failed');
      }
    } catch (error) {
      setError('Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (entity: any, entityTypeParam: string) => {
    if (window.confirm(`Are you sure you want to delete this ${entityTypeParam}?`)) {
      setLoading(true);
      try {
        const response = await apiClient.authenticatedRequest(`/${entityTypeParam}s/${entity.id}`, {
          method: 'DELETE',
        });

        if (response?.status === 200) {
          setSuccess(`${entityTypeParam} deleted successfully`);
          loadEntities();
        } else {
          setError(response?.error || 'Delete failed');
        }
      } catch (error) {
        setError('Delete failed');
      } finally {
        setLoading(false);
      }
    }
  };

  const renderEntityTable = (entities: any[], entityType: string, columns: string[]) => (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            {columns.map((column) => (
              <TableCell key={column}>{column}</TableCell>
            ))}
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {entities.map((entity) => (
            <TableRow key={entity.id}>
              {columns.map((column) => (
                <TableCell key={column}>
                  {column === 'Status' ? (
                    <Chip
                      label={entity.status}
                      color={
                        entity.status === 'ACTIVE' ? 'success' :
                        entity.status === 'INACTIVE' ? 'error' : 'warning'
                      }
                      size="small"
                    />
                  ) : column === 'Role' ? (
                    <Chip
                      label={entity.role}
                      color={
                        entity.role === 'ADMIN' ? 'error' :
                        entity.role === 'OPERATOR' ? 'warning' : 'default'
                      }
                      size="small"
                    />
                  ) : (
                    entity[column.toLowerCase().replace(/\s+/g, '')] || entity[column.toLowerCase()]
                  )}
                </TableCell>
              ))}
              <TableCell>
                <IconButton
                  size="small"
                  onClick={() => handleOpenDialog('view', entity, entityType)}
                >
                  <ViewIcon />
                </IconButton>
                <IconButton
                  size="small"
                  onClick={() => handleOpenDialog('edit', entity, entityType)}
                >
                  <EditIcon />
                </IconButton>
                <IconButton
                  size="small"
                  onClick={() => handleDelete(entity, entityType)}
                >
                  <DeleteIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

  const renderForm = () => {
    switch (entityType) {
      case 'user':
        return (
          <>
            <TextField
              fullWidth
              label="Username"
              value={formData.username || ''}
              onChange={(e) => handleFormChange('username', e.target.value)}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={formData.email || ''}
              onChange={(e) => handleFormChange('email', e.target.value)}
              margin="normal"
            />
            <FormControl fullWidth margin="normal">
              <InputLabel>Role</InputLabel>
              <Select
                value={formData.role || 'OBSERVER'}
                onChange={(e) => handleFormChange('role', e.target.value)}
                label="Role"
              >
                <MenuItem value="OBSERVER">Observer</MenuItem>
                <MenuItem value="OPERATOR">Operator</MenuItem>
                <MenuItem value="ADMIN">Admin</MenuItem>
              </Select>
            </FormControl>
          </>
        );

      case 'device':
        return (
          <>
            <TextField
              fullWidth
              label="Name"
              value={formData.name || ''}
              onChange={(e) => handleFormChange('name', e.target.value)}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Type"
              value={formData.type || ''}
              onChange={(e) => handleFormChange('type', e.target.value)}
              margin="normal"
            />
            <FormControl fullWidth margin="normal">
              <InputLabel>Status</InputLabel>
              <Select
                value={formData.status || 'ACTIVE'}
                onChange={(e) => handleFormChange('status', e.target.value)}
                label="Status"
              >
                <MenuItem value="ACTIVE">Active</MenuItem>
                <MenuItem value="INACTIVE">Inactive</MenuItem>
                <MenuItem value="MAINTENANCE">Maintenance</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth margin="normal">
              <InputLabel>Group</InputLabel>
              <Select
                value={formData.groupId || ''}
                onChange={(e) => handleFormChange('groupId', e.target.value)}
                label="Group"
              >
                {groups.map((group) => (
                  <MenuItem key={group.id} value={group.id}>
                    {group.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth margin="normal">
              <InputLabel>Location</InputLabel>
              <Select
                value={formData.locationId || ''}
                onChange={(e) => handleFormChange('locationId', e.target.value)}
                label="Location"
              >
                {locations.map((location) => (
                  <MenuItem key={location.id} value={location.id}>
                    {location.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </>
        );

      case 'group':
        return (
          <>
            <TextField
              fullWidth
              label="Name"
              value={formData.name || ''}
              onChange={(e) => handleFormChange('name', e.target.value)}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Description"
              multiline
              rows={3}
              value={formData.description || ''}
              onChange={(e) => handleFormChange('description', e.target.value)}
              margin="normal"
            />
          </>
        );

      case 'location':
        return (
          <>
            <TextField
              fullWidth
              label="Name"
              value={formData.name || ''}
              onChange={(e) => handleFormChange('name', e.target.value)}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Address"
              value={formData.address || ''}
              onChange={(e) => handleFormChange('address', e.target.value)}
              margin="normal"
            />
            <TextField
              fullWidth
              label="City"
              value={formData.city || ''}
              onChange={(e) => handleFormChange('city', e.target.value)}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Country"
              value={formData.country || ''}
              onChange={(e) => handleFormChange('country', e.target.value)}
              margin="normal"
            />
          </>
        );

      default:
        return null;
    }
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <DashboardIcon sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Device Management Dashboard
          </Typography>
          <Button color="inherit" onClick={handleLogout} startIcon={<LogoutIcon />}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: 4 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(5, 1fr)' }, gap: 3, mb: 3 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" component="div">
                Users
              </Typography>
              <Typography variant="h4" color="primary">
                {users.length}
              </Typography>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Typography variant="h6" component="div">
                Devices
              </Typography>
              <Typography variant="h4" color="primary">
                {devices.length}
              </Typography>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Typography variant="h6" component="div">
                Groups
              </Typography>
              <Typography variant="h4" color="primary">
                {groups.length}
              </Typography>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Typography variant="h6" component="div">
                Locations
              </Typography>
              <Typography variant="h4" color="primary">
                {locations.length}
              </Typography>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Typography variant="h6" component="div">
                Audits
              </Typography>
              <Typography variant="h4" color="primary">
                {audits.length}
              </Typography>
            </CardContent>
          </Card>
        </Box>

        <Paper sx={{ width: '100%' }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={tabValue} onChange={handleTabChange} aria-label="dashboard tabs">
              <Tab label="Users" icon={<PersonIcon />} {...a11yProps(0)} />
              <Tab label="Devices" icon={<DeviceIcon />} {...a11yProps(1)} />
              <Tab label="Groups" icon={<GroupIcon />} {...a11yProps(2)} />
              <Tab label="Locations" icon={<LocationIcon />} {...a11yProps(3)} />
              <Tab label="Audits" icon={<AuditIcon />} {...a11yProps(4)} />
            </Tabs>
          </Box>

          <TabPanel value={tabValue} index={0}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Users Management</Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenDialog('create', null, 'user')}
              >
                Add User
              </Button>
            </Box>
            {loading ? (
              <CircularProgress />
            ) : (
              renderEntityTable(users, 'user', ['ID', 'Username', 'Email', 'Role', 'Created At'])
            )}
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Devices Management</Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenDialog('create', null, 'device')}
              >
                Add Device
              </Button>
            </Box>
            {loading ? (
              <CircularProgress />
            ) : (
              renderEntityTable(devices, 'device', ['ID', 'Name', 'Type', 'Status', 'Group', 'Location'])
            )}
          </TabPanel>

          <TabPanel value={tabValue} index={2}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Groups Management</Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenDialog('create', null, 'group')}
              >
                Add Group
              </Button>
            </Box>
            {loading ? (
              <CircularProgress />
            ) : (
              renderEntityTable(groups, 'group', ['ID', 'Name', 'Description', 'Created At'])
            )}
          </TabPanel>

          <TabPanel value={tabValue} index={3}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Locations Management</Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenDialog('create', null, 'location')}
              >
                Add Location
              </Button>
            </Box>
            {loading ? (
              <CircularProgress />
            ) : (
              renderEntityTable(locations, 'location', ['ID', 'Name', 'Address', 'City', 'Country'])
            )}
          </TabPanel>

          <TabPanel value={tabValue} index={4}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Audit Logs</Typography>
            </Box>
            {loading ? (
              <CircularProgress />
            ) : (
              renderEntityTable(audits, 'audit', ['ID', 'Action', 'Details', 'User', 'Timestamp'])
            )}
          </TabPanel>
        </Paper>
      </Container>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {dialogType === 'create' ? `Create ${entityType}` :
           dialogType === 'edit' ? `Edit ${entityType}` : `View ${entityType}`}
        </DialogTitle>
        <DialogContent>
          {dialogType === 'view' ? (
            <Box>
              {Object.entries(selectedEntity || {}).map(([key, value]) => (
                <Typography key={key} sx={{ mb: 1 }}>
                  <strong>{key}:</strong> {String(value)}
                </Typography>
              ))}
            </Box>
          ) : (
            <Box sx={{ pt: 1 }}>
              {renderForm()}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          {dialogType !== 'view' && (
            <Button
              onClick={handleSubmit}
              variant="contained"
              disabled={loading}
            >
              {loading ? <CircularProgress size={20} /> : dialogType === 'create' ? 'Create' : 'Update'}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Dashboard; 