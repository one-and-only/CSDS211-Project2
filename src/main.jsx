import { createRoot } from 'react-dom/client'
import * as React from 'react';
import './index.css';
import * as MUI from '@mui/material';
import * as Icons from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';

const priorityIntToStringMap = {
  0: "Low",
  1: "Medium",
  2: "High"
};

function AddTodoDialog({ openCloseState, initialState = null, mode = "add" }) {
  const [deadline, setDeadline] = React.useState(null);
  const [priority, setPriority] = React.useState(-1);
  const [description, setDescription] = React.useState("");
  const [title, setTitle] = React.useState("");
  
  const [rowIdForUpdate, setRowIdForUpdate] = React.useState(-1); 

  React.useEffect(() => {
    if (initialState !== null) {
      setDeadline(dayjs(initialState.deadline));
      setPriority(initialState.priority.toString());
      setDescription(initialState.description);
      setTitle(initialState.title);
      setRowIdForUpdate(initialState.todoId);
    }
  }, [initialState]);

  const validateAndSubmit = (e) => {
    e.preventDefault();
    if (![0, 1, 2].includes(parseInt(priority)) || description === "" || title === "" || deadline === null) {
      alert('Please ensure all form fields are valid before submitting!');
      return;
    }

    const dateToStore = dayjs.isDayjs(deadline) ? deadline.toDate() : deadline;
    if (deadline < new Date()) {
      toastr.error('Deadline cannot be in the past', 'Deadline Error!');
      return;
    }

    if (mode === 'add') {
      openCloseState.addRow({ 
        title, 
        description, 
        deadline: dateToStore, 
        priority: parseInt(priority), 
        isComplete: false 
      });
      toastr.success('Row was added successfully!');
    } else {
      openCloseState.updateRow(rowIdForUpdate, { 
        title, 
        description, 
        deadline: dateToStore, 
        priority: parseInt(priority)
      });
      toastr.success('Row was updated successfully!');
    }

    openCloseState.setDialogIsOpen(false);
  };

  const triggerButton = mode === 'add' 
    ? (
      <MUI.Button variant="outlined" onClick={() => openCloseState.setDialogIsOpen(true)}>
        <Icons.Add /> Add
      </MUI.Button>
    ) 
    : (
      <MUI.Button variant="contained" color="primary" onClick={() => openCloseState.setDialogIsOpen(true)}>
        <Icons.Edit /> Edit
      </MUI.Button>
    );

  return (
    <>
      {triggerButton}
      <MUI.Dialog open={openCloseState.dialogIsOpen} onClose={() => openCloseState.setDialogIsOpen(false)}>
        <MUI.DialogTitle>{mode === 'add' ? 'Add Task' : 'Edit Task'}</MUI.DialogTitle>
        <MUI.DialogContent>
          <MUI.DialogContentText>
            {mode === 'add' ? 'Add a To-Do using the form below:' : 'Update your To-Do details:'}
          </MUI.DialogContentText>
          <form id="addTodoForm" onSubmit={validateAndSubmit}>
            <MUI.TextField
              autoFocus
              required
              margin="dense"
              id="title"
              name="title"
              value={title}
              onChange={(e) => setTitle(e.currentTarget.value)}
              label="Title"
              fullWidth
              variant="standard"
            />
            <MUI.TextField
              required
              margin="dense"
              id="description"
              value={description}
              onChange={(e) => setDescription(e.currentTarget.value)}
              name="description"
              label="Description"
              fullWidth
              variant="standard"
            />
            <div style={{ marginTop: '1rem' }}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker 
                  value={deadline}
                  slotProps={{ textField: { required: true, fullWidth: true } }} 
                  onChange={(value) => setDeadline(value)} 
                  label='Deadline' 
                />
              </LocalizationProvider>
            </div>
            
            <MUI.FormLabel style={{ marginTop: 20, display: 'block' }} id="prio-label">Priority:</MUI.FormLabel>
            <MUI.RadioGroup
              row
              aria-labelledby="prio-label"
              name="row-radio-buttons-group"
              value={priority}
              onChange={(_, value) => setPriority(value)}
            >
              <MUI.FormControlLabel value="0" control={<MUI.Radio />} label="Low" />
              <MUI.FormControlLabel value="1" control={<MUI.Radio />} label="Medium" />
              <MUI.FormControlLabel value="2" control={<MUI.Radio />} label="High" />
            </MUI.RadioGroup>
          </form>
        </MUI.DialogContent>
        <MUI.DialogActions>
          <MUI.Button variant="contained" color='error' onClick={() => openCloseState.setDialogIsOpen(false)}>
            <Icons.Cancel /> Cancel
          </MUI.Button>
          <MUI.Button type="submit" variant="contained" color='primary' form="addTodoForm">
             {mode === 'add' ? <><Icons.PlusOne /> Add</> : <><Icons.Save /> Save</>}
          </MUI.Button>
        </MUI.DialogActions>
      </MUI.Dialog>
    </>
  );
}

function TodoRow({ row, onUpdate, onDelete }) {
  const [isEditOpen, setIsEditOpen] = React.useState(false);

  const handleRowUpdate = (id, updatedData) => {
    onUpdate(id, { ...updatedData, todoId: id, isComplete: row.isComplete });
  };

  return (
    <MUI.TableRow
      sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
    >
      <MUI.TableCell component="th" scope="row">
        {row.title}
      </MUI.TableCell>
      <MUI.TableCell align="right">{row.description}</MUI.TableCell>
      <MUI.TableCell align="right">
        {`${row.deadline.getMonth() + 1}/${row.deadline.getDate()}/${row.deadline.getFullYear().toString().substring(2)}`}
      </MUI.TableCell>
      <MUI.TableCell align="right">{priorityIntToStringMap[row.priority]}</MUI.TableCell>
      <MUI.TableCell>
        <MUI.Checkbox 
          checked={row.isComplete} 
          onClick={() => onUpdate(row.todoId, { ...row, isComplete: !row.isComplete })} 
          align="right" 
        />
      </MUI.TableCell>
      <MUI.TableCell align="right">
        {row.isComplete ? null : (
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
             <AddTodoDialog 
                mode="edit"
                openCloseState={{ 
                  dialogIsOpen: isEditOpen, 
                  setDialogIsOpen: setIsEditOpen, 
                  updateRow: handleRowUpdate 
                }} 
                initialState={{
                  deadline: row.deadline, 
                  priority: row.priority, 
                  description: row.description, 
                  title: row.title, 
                  todoId: row.todoId
                }} 
              />
              
              {/* DELETE BUTTON */}
              <MUI.Button color='error' variant='contained' onClick={() => onDelete(row.todoId)}>
                <Icons.Cancel /> Delete
              </MUI.Button>
          </div>
        )}
      </MUI.TableCell>
    </MUI.TableRow>
  );
}

function App() {
  const [rows, setRows] = React.useState([{ 
    title: "title1", 
    description: "description1", 
    deadline: new Date(), 
    priority: 0, 
    isComplete: false, 
    todoId: 0 
  }]);
  
  const [dialogIsOpen, setDialogIsOpen] = React.useState(false);

  const addRow = (data) => {
    setRows(currentRows => {
      const newId = currentRows.length > 0 ? Math.max(...currentRows.map(r => r.todoId)) + 1 : 0;
      return [...currentRows, { ...data, todoId: newId }];
    });
  };

  const removeRow = (rowId) => {
    setRows(currentRows => currentRows.filter(x => x.todoId !== rowId));
    toastr.success('row was deleted successfully!');
  };

  const updateRow = (rowId, data) => {
    setRows(currentRows => {
      return currentRows.map(row => {
        if (row.todoId === rowId) {
          return data;
        }
        return row;
      });
    });
  };

  return (
    <>
      <MUI.TableContainer component={MUI.Paper}>
        <MUI.Table stickyHeader sx={{ minWidth: 650 }} aria-label="sticky table">
          <MUI.TableHead>
            <MUI.TableRow>
              <MUI.TableCell align="right">FRAMEWORKS</MUI.TableCell>
              <MUI.TableCell align="right">
                <AddTodoDialog 
                  mode="add"
                  openCloseState={{ dialogIsOpen, setDialogIsOpen, addRow }} 
                />
              </MUI.TableCell>
            </MUI.TableRow>
            <MUI.TableRow>
              <MUI.TableCell>Title</MUI.TableCell>
              <MUI.TableCell align="right">Description</MUI.TableCell>
              <MUI.TableCell align="right">Deadline</MUI.TableCell>
              <MUI.TableCell align="right">Priority</MUI.TableCell>
              <MUI.TableCell align="right">isComplete</MUI.TableCell>
              <MUI.TableCell align="right">Action</MUI.TableCell>
            </MUI.TableRow>
          </MUI.TableHead>
          <MUI.TableBody>
            {rows.map((row) => (
              <TodoRow 
                key={row.todoId} 
                row={row} 
                onUpdate={updateRow} 
                onDelete={removeRow} 
              />
            ))}
          </MUI.TableBody>
        </MUI.Table>
      </MUI.TableContainer>
    </>
  )
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)