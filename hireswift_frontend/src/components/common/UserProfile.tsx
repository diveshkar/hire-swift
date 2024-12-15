import React from 'react'

function UserProfile() {
  return (
    <div className="parent grid grid-cols-5 grid-rows-5 gap-0">
 
  <div className="div1 col-span-2 row-span-3 bg-gray-300">
    <h2>User Profile</h2>
  </div>
  <div className="div2 col-span-2 row-span-2 bg-gray-400">
    <p>Information section</p>
  </div>
  <div className="div3 col-span-3 row-span-2 bg-gray-500">
    <p>About section</p>
  </div>
  <div className="div4 col-span-3 row-span-1 bg-gray-600">
    <p>Social Links</p>
  </div>
  <div className="div5 col-span-3 row-span-2 bg-gray-700">
    <p>Activity Feed</p>
  </div>
</div>

  )
}

export default UserProfile