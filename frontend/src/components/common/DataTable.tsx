import React from 'react';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, TablePagination, Checkbox, Box, Typography
} from '@mui/material';

export interface Column {
  id: string;
  label: string;
  minWidth?: number;
  align?: 'right' | 'left' | 'center';
  format?: (value: any, row: any) => React.ReactNode;
}

interface Props {
  columns: Column[];
  rows: any[];
  page: number;
  rowsPerPage: number;
  totalRows: number;
  onPageChange: (newPage: number) => void;
  onRowsPerPageChange?: (newPerPage: number) => void;
  selectedRowIds?: string[];
  onRowSelectToggle?: (id: string) => void;
  onSelectAll?: (checked: boolean) => void;
}

export const DataTable: React.FC<Props> = ({
  columns, rows, page, rowsPerPage, totalRows,
  onPageChange, onRowsPerPageChange,
  selectedRowIds = [], onRowSelectToggle, onSelectAll
}) => {
  return (
    <Paper sx={{ width: '100%', overflow: 'hidden', background: 'rgba(17, 24, 39, 0.6)' }}>
      <TableContainer sx={{ maxHeight: 600 }}>
        <Table stickyHeader aria-label="data table">
          <TableHead>
            <TableRow>
              {onRowSelectToggle && (
                <TableCell padding="checkbox" sx={{ background: '#1e293b' }}>
                  <Checkbox
                    color="primary"
                    indeterminate={selectedRowIds.length > 0 && selectedRowIds.length < rows.length}
                    checked={rows.length > 0 && selectedRowIds.length === rows.length}
                    onChange={(e) => onSelectAll && onSelectAll(e.target.checked)}
                  />
                </TableCell>
              )}
              {columns.map((column) => (
                <TableCell
                  key={column.id}
                  align={column.align}
                  style={{ minWidth: column.minWidth }}
                  sx={{ background: '#1e293b', fontWeight: 700, color: '#f1f5f9' }}
                >
                  {column.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length + (onRowSelectToggle ? 1 : 0)} align="center" sx={{ py: 6 }}>
                  <Typography color="text.secondary">No records found matching query criteria</Typography>
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row, idx) => {
                const isItemSelected = selectedRowIds.includes(row.id);
                return (
                  <TableRow hover role="checkbox" tabIndex={-1} key={row.id || idx} selected={isItemSelected}>
                    {onRowSelectToggle && (
                      <TableCell padding="checkbox">
                        <Checkbox
                          color="primary"
                          checked={isItemSelected}
                          onChange={() => onRowSelectToggle(row.id)}
                        />
                      </TableCell>
                    )}
                    {columns.map((column) => {
                      const val = row[column.id];
                      return (
                        <TableCell key={column.id} align={column.align} sx={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          {column.format ? column.format(val, row) : val}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        rowsPerPageOptions={[10, 20, 50, 100]}
        component="div"
        count={totalRows}
        rowsPerPage={rowsPerPage}
        page={page - 1} // MUI uses 0-indexed pages
        onPageChange={(_, newP) => onPageChange(newP + 1)}
        onRowsPerPageChange={(e) => onRowsPerPageChange && onRowsPerPageChange(parseInt(e.target.value, 10))}
        sx={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', color: '#94a3b8' }}
      />
    </Paper>
  );
};
