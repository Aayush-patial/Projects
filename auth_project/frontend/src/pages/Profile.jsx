import { useState,useEffect } from "react";
import "./Profile.css";

function Profile(){
    const [user,setUser] = useState(null);
    const [activeTab,setActiveTab] = useState("personal");
    const [uploading, setUploading] = useState(false);


    useEffect(()=>{
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    } ,[]);

    const handlePictureChange = async (e) =>{
      const file = e.target.files[0];
      if(!file){
        return;
      }

      setUploading(true);
      try{
        const formData = new FormData();
        formData.append("image",file);

        const res = await fetch("http://localhost:5000/upload",{
          method:"POST",
          body:formData,
        });
        const data = await res.json();

        if(!res.ok){
          alert(data.error || "Image upload failed");
          return;
        }

        const updateUser = { ... user, profileImage: data.imageUrl};
        setUser(updateUser);
        localStorage.setItem("user",JSON.stringify(updateUser));
        window.location.reload();
      }catch (err){
        alert("Upload failed ");
      } finally{
        setUploading(false);
      }
    };

    if(!user){
        return (
            <div className="profile-page">
                <p>Please log in to view your profile</p>
            </div>
        )
    }

    return (
        <>
        <div className="profile-page">
      <div className="profile-sidebar">
        <div className="profile-avatar">
          {user.profileImage ? (
            <img 
             src = {user.profileImage}
             alt="Profile"
             className = "profile-avatar-img"
            />
          ) : (
            <i className="fa-solid fa-circle-user"></i>
          )}
        </div>
           <label className="profile-avatar-upload">
            {uploading ? "Uploading..." : "Change photo"}
            <input
              type="file"
              accept="image/*"
              onChange={handlePictureChange}
              disabled={uploading}
              hidden
            />
          </label>


        <h3>{user.userName}</h3>
        <p className="profile-email">{user.email}</p>
 
        <ul className="profile-menu">
          <li
            className={activeTab === "personal" ? "active" : ""}
            onClick={() => setActiveTab("personal")}
          >
            Personal Information
          </li>
          <li
            className={activeTab === "orders" ? "active" : ""}
            onClick={() => setActiveTab("orders")}
          >
            My Orders
          </li>
          <li
            className={activeTab === "address" ? "active" : ""}
            onClick={() => setActiveTab("address")}
          >
            Saved Addresses
          </li>
          <li
            className={activeTab === "settings" ? "active" : ""}
            onClick={() => setActiveTab("settings")}
          >
            Settings
          </li>
        </ul>
      </div>
 
      <div className="profile-content">
        {activeTab === "personal" && (
          <div className="profile-section">
            <h2>Personal Information</h2>
            <div className="profile-field">
              <label>Full Name</label>
              <input type="text" defaultValue={user.userName} />
            </div>
            <div className="profile-field">
              <label>Email</label>
              <input type="email" defaultValue={user.email} />
            </div>
            <div className="profile-field">
              <label>Phone Number</label>
              <input type="text" placeholder="Add phone number" />
            </div>
            <button className="save-btn">Save Changes</button>
          </div>
        )}
 
        {activeTab === "orders" && (
          <div className="profile-section">
            <h2>My Orders</h2>
            <p className="empty-state">You have no orders yet.</p>
          </div>
        )}
 
        {activeTab === "address" && (
          <div className="profile-section">
            <h2>Saved Addresses</h2>
            <p className="empty-state">No saved addresses.</p>
            <button className="save-btn">Add New Address</button>
          </div>
        )}
 
        {activeTab === "settings" && (
          <div className="profile-section">
            <h2>Settings</h2>
            <div className="profile-field">
              <label>Change Password</label>
              <input type="password" placeholder="New password" />
            </div>
            <button className="save-btn">Update Password</button>
          </div>
        )}
      </div>
    </div>
  

 
        </>
    )
};

 
export default Profile;