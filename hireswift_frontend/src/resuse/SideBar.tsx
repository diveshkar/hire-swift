import { useNavigate } from 'react-router-dom';
import { Util } from '../utils/util';
import { useTokenContext } from '../contexts/TokenContext';
import { UserIcon } from '@heroicons/react/16/solid';
import { ROLE_TYPES } from '../enums/roleEnums';

function SideBar() {
  const nav = useNavigate();
  const { clearToken } = useTokenContext();

  const handleLogout = () => {
    clearToken();
    nav('/');
  };
  const role = Util.getRole();

  return (
    <div className="w-[20%] bg-gray-800 text-white p-6 flex flex-col min-h-screen">
      <div className="flex w-full items-center border-b-2">
      <h2 className="text-2xl w-full font-bold">Menu</h2>
      <span onClick={() => nav('/userProfile')} className="hover:text-gray-300 cursor-pointer flex items-center">
          <UserIcon className="h-5 w-5 mr-2" />
      </span>
      </div>
      <nav className="flex mt-4 flex-col space-y-4 flex-grow">
        {role === ROLE_TYPES.USER && (
          <div className='flex flex-col space-y-4'>
            <span onClick={() => nav('/viewTask')} className="hover:text-gray-300 cursor-pointer">View Tasks</span>
            <span onClick={() => nav('/postTask')} className="hover:text-gray-300 cursor-pointer">Post Task</span>
          </div>
        )}
        {role === ROLE_TYPES.PROVIDER && (
          <div className='flex flex-col space-y-4'>
            <span onClick={() => nav('/provider-dashboard')} className="hover:text-gray-300 cursor-pointer">Dashboard</span>
            <span onClick={() => nav('/provider-task')} className="hover:text-gray-300 cursor-pointer">Tasks</span>
          </div>
        )}
      </nav>
      <button
        onClick={handleLogout}
        className="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded"
      >
        Logout
      </button>
    </div>
  );
}

export default SideBar;