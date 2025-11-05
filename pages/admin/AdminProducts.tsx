
import React, { useState, useMemo } from 'react';
import { db } from '../../services/firebase';
import { useFirebaseData } from '../../hooks/useFirebaseData';
import { Product, Category, Ingredient, RecipeItem } from '../../types';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Spinner from '../../components/ui/Spinner';
import { toast } from '../../components/ui/Toast';
import { PencilIcon, TrashIcon, PlusCircleIcon } from '@heroicons/react/24/outline';

const AdminProducts: React.FC = () => {
  const { data: products, loading: loadingProducts } = useFirebaseData<Product>('products');
  const { data: categories, loading: loadingCategories } = useFirebaseData<Category>('categories');
  const { data: ingredients, loading: loadingIngredients } = useFirebaseData<Ingredient>('ingredients');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Partial<Product> | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleOpenModal = (product: Partial<Product> | null = null) => {
    setCurrentProduct(product ? { ...product, recipe: product.recipe || [] } : { recipe: [] });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentProduct(null);
  };

  const handleOpenDeleteModal = (product: Product) => {
    setCurrentProduct(product);
    setIsDeleteModalOpen(true);
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setCurrentProduct(null);
  };

  const handleSaveProduct = async () => {
    if (!currentProduct || !currentProduct.name || !currentProduct.price || !currentProduct.categoryId) {
      toast.error('Please fill all required fields.');
      return;
    }

    try {
      if (currentProduct.id) {
        // Edit
        const { id, ...productData } = currentProduct;
        await db.ref(`products/${id}`).update(productData);
        toast.success('Product updated successfully!');
      } else {
        // Add
        await db.ref('products').push(currentProduct).key;
        toast.success('Product added successfully!');
      }
      handleCloseModal();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleDeleteProduct = async () => {
    if (!currentProduct?.id) return;
    try {
      await db.ref(`products/${currentProduct.id}`).remove();
      toast.success('Product deleted successfully!');
      handleCloseDeleteModal();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleRecipeChange = (ingredientId: string, quantity: string) => {
    if (!currentProduct) return;
    const qty = parseFloat(quantity);
    let newRecipe = [...(currentProduct.recipe || [])];
    const existingIndex = newRecipe.findIndex(item => item.ingredientId === ingredientId);

    if (qty > 0) {
      if (existingIndex > -1) {
        newRecipe[existingIndex] = { ingredientId, quantity: qty };
      } else {
        newRecipe.push({ ingredientId, quantity: qty });
      }
    } else {
        newRecipe = newRecipe.filter(item => item.ingredientId !== ingredientId);
    }

    setCurrentProduct({ ...currentProduct, recipe: newRecipe });
  };
  
  const filteredProducts = useMemo(() => {
    return products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [products, searchTerm]);

  const loading = loadingProducts || loadingCategories || loadingIngredients;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-[#6B4226]">Manage Products</h2>
        <Button onClick={() => handleOpenModal()} size="md">
          <PlusCircleIcon className="h-5 w-5 mr-2" /> Add Product
        </Button>
      </div>
      <Input
        type="text"
        placeholder="Search products..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="mb-4"
      />
      {loading ? (
        <div className="flex justify-center"><Spinner /></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3">Name</th>
                <th scope="col" className="px-6 py-3">Category</th>
                <th scope="col" className="px-6 py-3">Price</th>
                <th scope="col" className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map(product => (
                <tr key={product.id} className="bg-white border-b hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{product.name}</td>
                  <td className="px-6 py-4">{categories.find(c => c.id === product.categoryId)?.name || 'N/A'}</td>
                  <td className="px-6 py-4">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(product.price)}</td>
                  <td className="px-6 py-4 flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => handleOpenModal(product)}><PencilIcon className="h-4 w-4" /></Button>
                    <Button variant="danger" size="sm" onClick={() => handleOpenDeleteModal(product)}><TrashIcon className="h-4 w-4" /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={currentProduct?.id ? 'Edit Product' : 'Add Product'}>
        <div className="space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar p-1">
          <Input label="Product Name" value={currentProduct?.name || ''} onChange={(e) => setCurrentProduct({ ...currentProduct, name: e.target.value })} required />
          <Input label="Price" type="number" value={currentProduct?.price || ''} onChange={(e) => setCurrentProduct({ ...currentProduct, price: parseFloat(e.target.value) || 0 })} required />
          <Input label="Image URL" value={currentProduct?.image || ''} onChange={(e) => setCurrentProduct({ ...currentProduct, image: e.target.value })} />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={currentProduct?.categoryId || ''}
              onChange={(e) => setCurrentProduct({ ...currentProduct, categoryId: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#6B4226]"
              required
            >
              <option value="" disabled>Select a category</option>
              {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
            </select>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Recipe (for HPP)</h4>
            <div className="space-y-2">
              {ingredients.map(ing => (
                <div key={ing.id} className="grid grid-cols-3 gap-2 items-center">
                  <label className="text-sm col-span-2">{ing.name}</label>
                  <div className="flex items-center">
                    <Input
                        type="number"
                        placeholder="0"
                        value={currentProduct?.recipe?.find(r => r.ingredientId === ing.id)?.quantity || ''}
                        onChange={(e) => handleRecipeChange(ing.id, e.target.value)}
                        className="w-full text-right"
                    />
                    <span className="ml-2 text-xs text-gray-500">{ing.unit}</span>
                   </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={handleCloseModal}>Cancel</Button>
            <Button onClick={handleSaveProduct}>Save Product</Button>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={isDeleteModalOpen} onClose={handleCloseDeleteModal} title="Confirm Deletion">
        <p>Are you sure you want to delete the product "{currentProduct?.name}"? This action cannot be undone.</p>
        <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={handleCloseDeleteModal}>Cancel</Button>
            <Button variant="danger" onClick={handleDeleteProduct}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
};

export default AdminProducts;
