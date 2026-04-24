'use client';

import { useState } from 'react';
import { Download, Plus, Receipt } from 'lucide-react';
import { Expense } from '@/types/expense';
import { useApp } from '@/context/AppContext';
import { formatCurrency, exportToCSV } from '@/lib/utils';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import ExpenseForm from '@/components/expenses/ExpenseForm';
import ExpenseFiltersBar from '@/components/expenses/ExpenseFilters';
import ExpenseItem from '@/components/expenses/ExpenseItem';

export default function ExpenseList() {
  const { expenses, filteredExpenses, filters, setFilters, resetFilters, updateExpense, deleteExpense, openAddModal } = useApp();
  const [editTarget, setEditTarget] = useState<Expense | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);

  const total = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  function handleEdit(expense: Expense) {
    setEditTarget(expense);
  }

  function handleEditSubmit(data: Parameters<typeof updateExpense>[1]) {
    if (editTarget) {
      updateExpense(editTarget.id, data);
      setEditTarget(null);
    }
  }

  function handleDeleteConfirm() {
    if (deleteTarget) {
      deleteExpense(deleteTarget.id);
      setDeleteTarget(null);
    }
  }

  return (
    <>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Expenses</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {expenses.length} total · {formatCurrency(expenses.reduce((s, e) => s + e.amount, 0))} spent
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => exportToCSV(filteredExpenses)}
              disabled={filteredExpenses.length === 0}
              className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              title="Export filtered expenses to CSV"
            >
              <Download size={15} />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
            <button
              onClick={openAddModal}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
            >
              <Plus size={15} />
              <span className="hidden sm:inline">Add Expense</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <ExpenseFiltersBar
            filters={filters}
            onChange={setFilters}
            onReset={resetFilters}
            totalCount={expenses.length}
            filteredCount={filteredExpenses.length}
          />
        </div>

        {/* Results summary */}
        {filteredExpenses.length > 0 && (
          <div className="flex items-center justify-between px-1">
            <span className="text-sm text-slate-500">
              {filteredExpenses.length} expense{filteredExpenses.length !== 1 ? 's' : ''}
            </span>
            <span className="text-sm font-semibold text-slate-900">
              Total: {formatCurrency(total)}
            </span>
          </div>
        )}

        {/* Expense list */}
        {filteredExpenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
              <Receipt size={28} className="text-slate-300" />
            </div>
            <h3 className="text-base font-semibold text-slate-700 mb-1">
              {expenses.length === 0 ? 'No expenses yet' : 'No matching expenses'}
            </h3>
            <p className="text-sm text-slate-400 max-w-xs">
              {expenses.length === 0
                ? 'Add your first expense to start tracking your spending.'
                : 'Try adjusting your search or filters.'}
            </p>
            {expenses.length === 0 && (
              <button
                onClick={openAddModal}
                className="mt-4 flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                <Plus size={15} />
                Add First Expense
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredExpenses.map(expense => (
              <ExpenseItem
                key={expense.id}
                expense={expense}
                onEdit={handleEdit}
                onDelete={setDeleteTarget}
              />
            ))}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editTarget}
        onClose={() => setEditTarget(null)}
        title="Edit Expense"
      >
        {editTarget && (
          <ExpenseForm
            initial={editTarget}
            onSubmit={handleEditSubmit}
            onCancel={() => setEditTarget(null)}
            submitLabel="Save Changes"
          />
        )}
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete expense"
        message={`Are you sure you want to delete "${deleteTarget?.description}"? This cannot be undone.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
