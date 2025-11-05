
import React, { useState } from 'react';
import { db } from '../../services/firebase';
import { useFirebaseData } from '../../hooks/useFirebaseData';
import { Ingredient } from '../../types';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Spinner from '../../components/ui/Spinner';
import { toast } from '../../components/ui/Toast';
import { PencilIcon, TrashIcon, PlusCircleIcon } from '@heroicons/react/24/outline';

const AdminIngredients: React.FC = () => {
  const { data: ingredients, loading } = useFirebaseData<Ingredient>('ingredients');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentIngredient, setCurrentIngredient] = useState<Partial<Ingredient> | null>(null);

  const handleOpenModal = (ingredient: Partial<Ingredient> | null = null) => {
    setCurrentIngredient(ingredient);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentIngredient(null);
  };

  const handleOpenDeleteModal = (ingredient: Ingredient) => {
    setCurrentIngredient(ingredient);
    setIsDeleteModalOpen(true);
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setCurrentIngredient(null);
  };

  const handleSaveIngredient = async () => {
    if (!currentIngredient || !currentIngredient.name || !currentIngredient.unit || currentIngredient.purchasePrice == null || currentIngredient.stock == null) {
      toast.error('Please fill all fields.');
      return;
    }

    try {
      if (currentIngredient.id) {
        const { id, ...ingredientData } = currentIngredient;
        await db.ref(`ingredients/${id}`).update(ingredientData);
        toast.success('Ingredient updated successfully!');
      } else {
        await db.ref('ingredients').push(currentIngredient);
        toast.success('Ingredient added successfully!');
      }
      handleCloseModal();
    } catch (error: any) {
      toast.error(error.message);
    }
  };
  
  const handleDeleteIngredient = async () => {
    if (!currentIngredient?.id) return;
    try {
      await db.ref(`ingredients/${currentIngredient.id}`).remove();
      toast.success('Ingredient deleted successfully!');
      handleCloseDeleteModal();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-[#6B4226]">Manage Ingredients</h2>
        <Button onClick={() => handleOpenModal()} size="md">
          <PlusCircleIcon className="h-5 w-5 mr-2" /> Add Ingredient
        </Button>
      </div>
      {loading ? (
        <div className="flex justify-center"><Spinner /></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3">Name</th>
                <th scope="col" className="px-6 py-3">Stock</th>
                <th scope="col" className="px-6 py-3">Unit</th>
                <th scope="col" className="px-6 py-3">Purchase Price</th>
                <th scope="col" className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {ingredients.map(ing => (
                <tr key={ing.id} className="bg-white border-b hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{ing.name}</td>
                  <td className="px-6 py-4">{ing.stock}</td>
                  <td className="px-6 py-4">{ing.unit}</td>
                  <td className="px-6 py-4">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(ing.purchasePrice)}</td>
                  <td className="px-6 py-4 flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => handleOpenModal(ing)}><PencilIcon className="h-4 w-4" /></Button>
                    <Button variant="danger" size="sm" onClick={() => handleOpenDeleteModal(ing)}><TrashIcon className="h-4 w-4" /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={currentIngredient?.id ? 'Edit Ingredient' : 'Add Ingredient'}>
        <div className="space-y-4">
          <Input label="Ingredient Name" value={currentIngredient?.name || ''} onChange={(e) => setCurrentIngredient({ ...currentIngredient, name: e.target.value })} />
          <Input label="Stock" type="number" value={currentIngredient?.stock || ''} onChange={(e) => setCurrentIngredient({ ...currentIngredient, stock: parseFloat(e.target.value) || 0 })} />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
            <select
              value={currentIngredient?.unit || ''}
              onChange={(e) => setCurrentIngredient({ ...currentIngredient, unit: e.target.value as Ingredient['unit'] })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#6B4226]"
            >
              <option value="" disabled>Select a unit</option>
              <option value="g">Gram (g)</option>
              <option value="ml">Milliliter (ml)</option>
              <option value="pcs">Pieces (pcs)</option>
            </select>
          </div>
          <Input label="Purchase Price (per unit)" type="number" value={currentIngredient?.purchasePrice || ''} onChange={(e) => setCurrentIngredient({ ...currentIngredient, purchasePrice: parseFloat(e.target.value) || 0 })} />
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="secondary" onClick={handleCloseModal}>Cancel</Button>
          <Button onClick={handleSaveIngredient}>Save Ingredient</Button>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={isDeleteModalOpen} onClose={handleCloseDeleteModal} title="Confirm Deletion">
        <p>Are you sure you want to delete the ingredient "{currentIngredient?.name}"? This action cannot be undone.</p>
        <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={handleCloseDeleteModal}>Cancel</Button>
            <Button variant="danger" onClick={handleDeleteIngredient}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
};

export default AdminIngredients;
