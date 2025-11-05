
import React, { useState } from 'react';
import { db } from '../../services/firebase';
import { useFirebaseData } from '../../hooks/useFirebaseData';
import { OperationalCost } from '../../types';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Spinner from '../../components/ui/Spinner';
import { toast } from '../../components/ui/Toast';
import { TrashIcon, PlusCircleIcon } from '@heroicons/react/24/outline';
import Modal from '../../components/ui/Modal';


const AdminCosts: React.FC = () => {
  const { data: costs, loading } = useFirebaseData<OperationalCost>('operationalCosts');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [costToDelete, setCostToDelete] = useState<OperationalCost | null>(null);


  const handleAddCost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || amount <= 0) {
      toast.error('Please provide a valid description and amount.');
      return;
    }

    try {
      const newCost: Omit<OperationalCost, 'id'> = {
        description,
        amount: Number(amount),
        timestamp: Date.now(),
      };
      await db.ref('operationalCosts').push(newCost);
      toast.success('Operational cost added!');
      setDescription('');
      setAmount('');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const openDeleteModal = (cost: OperationalCost) => {
    setCostToDelete(cost);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setCostToDelete(null);
    setIsDeleteModalOpen(false);
  };

  const handleDeleteCost = async () => {
    if (!costToDelete) return;
    try {
        await db.ref(`operationalCosts/${costToDelete.id}`).remove();
        toast.success('Cost deleted successfully!');
        closeDeleteModal();
    } catch (error: any) {
        toast.error(`Failed to delete cost: ${error.message}`);
    }
  };


  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-[#6B4226] mb-4">Add Operational Cost</h2>
          <form onSubmit={handleAddCost} className="space-y-4">
            <Input
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Electricity Bill"
              required
            />
            <Input
              label="Amount (IDR)"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value === '' ? '' : parseFloat(e.target.value))}
              placeholder="e.g., 500000"
              required
            />
            <Button type="submit" className="w-full">
              <PlusCircleIcon className="h-5 w-5 mr-2" /> Add Cost
            </Button>
          </form>
        </div>
      </div>
      <div className="lg:col-span-2">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-[#6B4226] mb-4">Cost History</h2>
          {loading ? (
            <div className="flex justify-center"><Spinner /></div>
          ) : (
            <div className="overflow-x-auto max-h-96 custom-scrollbar">
              <table className="w-full text-sm text-left text-gray-500">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 sticky top-0">
                  <tr>
                    <th scope="col" className="px-6 py-3">Date</th>
                    <th scope="col" className="px-6 py-3">Description</th>
                    <th scope="col" className="px-6 py-3">Amount</th>
                    <th scope="col" className="px-6 py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {[...costs].sort((a, b) => b.timestamp - a.timestamp).map(cost => (
                    <tr key={cost.id} className="bg-white border-b hover:bg-gray-50">
                      <td className="px-6 py-4">{new Date(cost.timestamp).toLocaleDateString('id-ID')}</td>
                      <td className="px-6 py-4 font-medium text-gray-900">{cost.description}</td>
                      <td className="px-6 py-4">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(cost.amount)}</td>
                      <td className="px-6 py-4">
                        <Button variant="danger" size="sm" onClick={() => openDeleteModal(cost)}>
                            <TrashIcon className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      <Modal isOpen={isDeleteModalOpen} onClose={closeDeleteModal} title="Confirm Deletion">
        <p>Are you sure you want to delete this cost entry? This action cannot be undone.</p>
        <p className="font-semibold mt-2">{costToDelete?.description} - {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(costToDelete?.amount || 0)}</p>
         <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={closeDeleteModal}>Cancel</Button>
            <Button variant="danger" onClick={handleDeleteCost}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
};

export default AdminCosts;
