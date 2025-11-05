
import React, { useState } from 'react';
import { db } from '../../services/firebase';
import { useFirebaseData } from '../../hooks/useFirebaseData';
import { Category } from '../../types';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Spinner from '../../components/ui/Spinner';
import { toast } from '../../components/ui/Toast';
import { PencilIcon, TrashIcon, PlusCircleIcon } from '@heroicons/react/24/outline';

const AdminCategories: React.FC = () => {
  const { data: categories, loading } = useFirebaseData<Category>('categories');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentCategory, setCurrentCategory] = useState<Partial<Category> | null>(null);

  const handleOpenModal = (category: Partial<Category> | null = null) => {
    setCurrentCategory(category);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentCategory(null);
  };

  const handleOpenDeleteModal = (category: Category) => {
    setCurrentCategory(category);
    setIsDeleteModalOpen(true);
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setCurrentCategory(null);
  };

  const handleSaveCategory = async () => {
    if (!currentCategory || !currentCategory.name) {
      toast.error('Category name cannot be empty.');
      return;
    }

    try {
      if (currentCategory.id) {
        await db.ref(`categories/${currentCategory.id}`).update({ name: currentCategory.name });
        toast.success('Category updated successfully!');
      } else {
        await db.ref('categories').push({ name: currentCategory.name });
        toast.success('Category added successfully!');
      }
      handleCloseModal();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleDeleteCategory = async () => {
    if (!currentCategory?.id) return;
    try {
      await db.ref(`categories/${currentCategory.id}`).remove();
      toast.success('Category deleted successfully!');
      handleCloseDeleteModal();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-[#6B4226]">Manage Categories</h2>
        <Button onClick={() => handleOpenModal()} size="md">
          <PlusCircleIcon className="h-5 w-5 mr-2" /> Add Category
        </Button>
      </div>
      {loading ? (
        <div className="flex justify-center"><Spinner /></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3">Category Name</th>
                <th scope="col" className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map(cat => (
                <tr key={cat.id} className="bg-white border-b hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{cat.name}</td>
                  <td className="px-6 py-4 flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => handleOpenModal(cat)}><PencilIcon className="h-4 w-4" /></Button>
                    <Button variant="danger" size="sm" onClick={() => handleOpenDeleteModal(cat)}><TrashIcon className="h-4 w-4" /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={currentCategory?.id ? 'Edit Category' : 'Add Category'}>
        <Input
          label="Category Name"
          value={currentCategory?.name || ''}
          onChange={(e) => setCurrentCategory({ ...currentCategory, name: e.target.value })}
        />
        <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={handleCloseModal}>Cancel</Button>
            <Button onClick={handleSaveCategory}>Save Category</Button>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={isDeleteModalOpen} onClose={handleCloseDeleteModal} title="Confirm Deletion">
        <p>Are you sure you want to delete the category "{currentCategory?.name}"? This action cannot be undone.</p>
        <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={handleCloseDeleteModal}>Cancel</Button>
            <Button variant="danger" onClick={handleDeleteCategory}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
};

export default AdminCategories;
