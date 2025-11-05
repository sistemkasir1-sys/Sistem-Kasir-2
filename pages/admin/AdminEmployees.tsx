
import React, { useState } from 'react';
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import { db } from '../../services/firebase';
import { useFirebaseData } from '../../hooks/useFirebaseData';
import { UserAccount } from '../../types';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Spinner from '../../components/ui/Spinner';
import { toast } from '../../components/ui/Toast';
import { PencilIcon, TrashIcon, PlusCircleIcon } from '@heroicons/react/24/outline';

const AdminEmployees: React.FC = () => {
  const { data: users, loading } = useFirebaseData<UserAccount>('users');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<Partial<UserAccount> & { password?: string } | null>(null);

  const handleOpenModal = (user: Partial<UserAccount> | null = null) => {
    setCurrentUser(user);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentUser(null);
  };

  const handleOpenDeleteModal = (user: UserAccount) => {
    setCurrentUser(user);
    setIsDeleteModalOpen(true);
  };
  
  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setCurrentUser(null);
  };

  const handleSaveUser = async () => {
    if (!currentUser || !currentUser.name || !currentUser.email || !currentUser.role) {
      toast.error('Please fill all fields.');
      return;
    }

    try {
      if (currentUser.uid) { // Editing existing user
        const { uid, ...userData } = currentUser;
        delete (userData as any).password; // Don't save password to DB
        await db.ref(`users/${uid}`).update(userData);
        toast.success('User updated successfully!');
      } else { // Adding new user
        if (!currentUser.password) {
          toast.error('Password is required for new users.');
          return;
        }
        // This requires a secondary Firebase app instance to not log out the admin
        // For simplicity, we'll note this is complex. In a real app, use Firebase Functions.
        // The below code will log out the admin. This is a known Firebase behavior.
        // A backend is required for seamless user creation by an admin.
        try {
            const tempAuth = firebase.auth();
            const adminUser = tempAuth.currentUser;
            if(!adminUser) throw new Error("Admin not logged in");
            const adminEmail = adminUser.email!;
            const adminPassword = prompt("Please re-enter your admin password to create a user:")!;
            if(!adminPassword) return;
            
            // Re-authenticate admin to perform sensitive operation
            const credential = firebase.auth.EmailAuthProvider.credential(adminEmail, adminPassword);
            await adminUser.reauthenticateWithCredential(credential);

            const userCredential = await firebase.auth().createUserWithEmailAndPassword(currentUser.email, currentUser.password);
            if (userCredential.user) {
              await db.ref(`users/${userCredential.user.uid}`).set({
                name: currentUser.name,
                email: currentUser.email,
                role: currentUser.role,
              });
               toast.success('User created successfully!');
            } else {
                 throw new Error("Could not create user.");
            }
        } catch (authError: any) {
            console.error(authError);
            toast.error(`User creation failed: ${authError.message}`);
        }
      }
      handleCloseModal();
    } catch (error: any) {
      toast.error(`An error occurred: ${error.message}`);
    }
  };

  const handleDeleteUser = async () => {
    if (!currentUser?.uid) return;
    try {
      // This only removes the user from the database, not from Firebase Auth.
      // Deleting from Auth requires the Admin SDK on a backend.
      await db.ref(`users/${currentUser.uid}`).remove();
      toast.success('User deleted from database!');
      toast.info('Note: User still exists in Firebase Authentication.');
      handleCloseDeleteModal();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-[#6B4226]">Manage Employees</h2>
        <Button onClick={() => handleOpenModal()} size="md">
          <PlusCircleIcon className="h-5 w-5 mr-2" /> Add Employee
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
                <th scope="col" className="px-6 py-3">Email</th>
                <th scope="col" className="px-6 py-3">Role</th>
                <th scope="col" className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.uid} className="bg-white border-b hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{user.name}</td>
                  <td className="px-6 py-4">{user.email}</td>
                  <td className="px-6 py-4 capitalize">{user.role}</td>
                  <td className="px-6 py-4 flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => handleOpenModal(user)}><PencilIcon className="h-4 w-4" /></Button>
                    <Button variant="danger" size="sm" onClick={() => handleOpenDeleteModal(user)}><TrashIcon className="h-4 w-4" /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={currentUser?.uid ? 'Edit Employee' : 'Add Employee'}>
        <div className="space-y-4">
          <Input label="Full Name" value={currentUser?.name || ''} onChange={(e) => setCurrentUser({ ...currentUser, name: e.target.value })} />
          <Input label="Email" type="email" value={currentUser?.email || ''} onChange={(e) => setCurrentUser({ ...currentUser, email: e.target.value })} disabled={!!currentUser?.uid} />
          {!currentUser?.uid && (
            <Input label="Password" type="password" value={currentUser?.password || ''} onChange={(e) => setCurrentUser({ ...currentUser, password: e.target.value })} />
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
            <select
              value={currentUser?.role || ''}
              onChange={(e) => setCurrentUser({ ...currentUser, role: e.target.value as UserAccount['role'] })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#6B4226]"
            >
              <option value="" disabled>Select a role</option>
              <option value="kasir">Kasir</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="secondary" onClick={handleCloseModal}>Cancel</Button>
          <Button onClick={handleSaveUser}>Save User</Button>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={isDeleteModalOpen} onClose={handleCloseDeleteModal} title="Confirm Deletion">
        <p>Are you sure you want to delete user "{currentUser?.name}" from the database? This does not remove them from Firebase Authentication.</p>
        <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={handleCloseDeleteModal}>Cancel</Button>
            <Button variant="danger" onClick={handleDeleteUser}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
};

export default AdminEmployees;
