'use client';

import { useApp } from '@/context/AppContext';
import Modal from '@/components/ui/Modal';
import ExpenseForm from '@/components/expenses/ExpenseForm';

export default function AddExpenseModal() {
  const { isAddModalOpen, closeAddModal, addExpense } = useApp();

  return (
    <Modal isOpen={isAddModalOpen} onClose={closeAddModal} title="Add Expense">
      <ExpenseForm
        onSubmit={data => {
          addExpense(data);
          closeAddModal();
        }}
        onCancel={closeAddModal}
        submitLabel="Add Expense"
      />
    </Modal>
  );
}
