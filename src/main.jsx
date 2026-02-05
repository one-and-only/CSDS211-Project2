import { createRoot } from 'react-dom/client'
import * as React from 'react';
import './index.css';
import * as MUI from '@mui/material';
import * as Icons from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

const priorityIntToStringMap = {
  0: "Low",
  1: "Medium",
  2: "High"
};

function AddTodoDialog({ openCloseState, initialState = null }) {
  const [deadline, setDeadline] = React.useState(null);
  const [priority, setPriority] = React.useState(-1);
  const [description, setDescription] = React.useState("");
  const [title, setTitle] = React.useState("");

  if (initialState !== null) {
    setDeadline(initialState.deadline);
    setPriority(initialState.priority);
    setDescription(initialState.description);
    setTitle(initialState.title);
  }

  const validateAndSubmit = (a, b, c) => {
    if (![0, 1, 2].includes(priority) || description === "" || title === "" || deadline === null) {
      toastr.error('Please ensure all form fields are valid before submitting!');
      return;
    }

    console.log("Will add row...");
  };

  return (
    <>
      <MUI.Button variant="outlined" onClick={() => openCloseState.setDialogIsOpen(!openCloseState.dialogIsOpen)}>
        <Icons.Add /> Add
      </MUI.Button>
      <MUI.Dialog open={openCloseState.dialogIsOpen}>
        <MUI.DialogTitle>To-Do Creator</MUI.DialogTitle>
        <MUI.DialogContent>
          <MUI.DialogContentText>
            Add a To-Do using the form below:
          </MUI.DialogContentText>
          <form id="addTodoForm">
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
              autoFocus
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
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker onChange={(value, context) => {
                if (context.validationError !== null) {
                  toastr.error('Please pick a valid date!');
                  return;
                }

                setDeadline(value.toDate());
              }} name='Deadline' label='Deadline' />
            </LocalizationProvider>
            <MUI.FormLabel style={{ marginTop: 10 }} id="todo-row-radio-buttons-group-label">Priority:</MUI.FormLabel>
            <MUI.RadioGroup
              row
              aria-labelledby="todo-row-radio-buttons-group-label"
              name="row-radio-buttons-group"
              required
              onChange={(_, value) => setPriority(value)}
            >
              <MUI.FormControlLabel value="0" control={<MUI.Radio />} label="Low" />
              <MUI.FormControlLabel value="1" control={<MUI.Radio />} label="Medium" />
              <MUI.FormControlLabel value="2" control={<MUI.Radio />} label="High" />
            </MUI.RadioGroup>
          </form>
        </MUI.DialogContent>
        <MUI.DialogActions>
          <MUI.Button onClick={() => openCloseState.setDialogIsOpen(false)}>Cancel</MUI.Button>
          <MUI.Button type="submit" form="subscription-form" onSubmit={validateAndSubmit}>
            Add
          </MUI.Button>
        </MUI.DialogActions>
      </MUI.Dialog>
    </>
  );
}

function App() {
  /**
   * schema:
   * {title: string, description: string, deadline: Date, priority: number, isComplete: boolean, todoId: number}
   */
  const [rows, setRows] = React.useState([{ title: "title1", description: "description1", deadline: new Date(), priority: 0, isComplete: false, todoId: 0 }]);
  const [dialogIsOpen, setDialogIsOpen] = React.useState(false);

  const addRow = (data) => {
    console.log("Adding row...");
    setRows(currentRows => {
      return [...currentRows, { ...data, todoId: currentRows.length }];
    });
  };

  const removeRow = (rowIndex) => {
    setRows(currentRows => {
      return currentRows.filter(x => x.todoId !== rowIndex);
    });
  };

  const updateRow = (index, data) => {
    setRows(rows => {
      const copied = [...rows];
      copied[index] = data;
      return copied;
    });
  };

  return (
    <>
      <MUI.TableContainer component={MUI.Paper}>
        <MUI.Table stickyHeader sx={{ minWidth: 650 }} aria-label="sticky table">
          <MUI.TableHead>
            <MUI.TableRow>
              <MUI.TableCell align="right">Frameworks</MUI.TableCell>
              <MUI.TableCell align="right"><AddTodoDialog openCloseState={{ dialogIsOpen, setDialogIsOpen, addRow }} /></MUI.TableCell>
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
            {rows.map((row, index) => (
              <MUI.TableRow
                key={row.title}
                sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
              >
                <MUI.TableCell component="th" scope="row">
                  {row.title}
                </MUI.TableCell>
                <MUI.TableCell align="right">{row.description}</MUI.TableCell>
                <MUI.TableCell align="right">{`${row.deadline.getMonth()}/${row.deadline.getDate()}/${row.deadline.getFullYear().toString().substring(2)}`}</MUI.TableCell>
                <MUI.TableCell align="right">{priorityIntToStringMap[row.priority]}</MUI.TableCell>
                <MUI.TableCell><MUI.Checkbox checked={row.isComplete} onClick={() => updateRow(index, { ...row, isComplete: !row.isComplete })} align="right" /></MUI.TableCell>
                <MUI.TableCell align="right">{
                  row.isComplete ? <></> : <><MUI.Button color='primary' variant='contained'><Icons.Create /> Update</MUI.Button><MUI.Button color='error' variant='contained' onClick={() => removeRow(row.todoId)}><Icons.Cancel /> Delete</MUI.Button></>
                }</MUI.TableCell>
              </MUI.TableRow>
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
