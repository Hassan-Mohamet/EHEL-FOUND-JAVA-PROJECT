import { useEffect, useState } from "react";

function Profile() {
  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    phone: "",
    role: "",
    clan: "",
    picture: "",
  });

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("user"));
    const savedPicture = localStorage.getItem("profilePicture");

    if (savedUser) {
      setProfile({
        fullName: savedUser.fullName || "",
        email: savedUser.email || "",
        phone: savedUser.phone || "",
        role: savedUser.role || "",
        clan: savedUser.clan || "",
        picture: savedPicture || "",
      });
    }
  }, []);

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handlePictureChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      setProfile({
        ...profile,
        picture: reader.result,
      });

      localStorage.setItem("profilePicture", reader.result);
    };

    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    const oldUser = JSON.parse(localStorage.getItem("user"));

    const updatedUser = {
      ...oldUser,
      fullName: profile.fullName,
      email: profile.email,
      phone: profile.phone,
      role: profile.role,
      clan: profile.clan,
    };

    localStorage.setItem("user", JSON.stringify(updatedUser));
    localStorage.setItem("profilePicture", profile.picture);

    alert("Profile updated successfully");
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Profile</h1>
          <p>Manage your personal account information.</p>
        </div>
      </div>

      <div className="profile-page-grid">
        <div className="form-card profile-card">
          <div className="profile-picture-wrapper">
            {profile.picture ? (
              <img
                src={profile.picture}
                alt="Profile"
                className="profile-picture"
              />
            ) : (
              <div className="profile-picture-placeholder">
                {profile.fullName
                  ? profile.fullName.charAt(0).toUpperCase()
                  : "A"}
              </div>
            )}

            <label className="primary-btn profile-upload-btn">
              Change Picture
              <input
                type="file"
                accept="image/*"
                onChange={handlePictureChange}
                hidden
              />
            </label>
          </div>

          <h2>{profile.fullName || "Admin User"}</h2>
          <p>{profile.role || "System User"}</p>
          <span>{profile.clan || "No Clan"}</span>
        </div>

        <div className="form-card">
          <h3>Profile Information</h3>

          <div className="form-grid profile-form-grid">
            <div>
              <label>Full Name</label>
              <input
                type="text"
                name="fullName"
                value={profile.fullName}
                onChange={handleChange}
              />
            </div>

            <div>
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={profile.email}
                onChange={handleChange}
              />
            </div>

            <div>
              <label>Phone Number</label>
              <input
                type="text"
                name="phone"
                value={profile.phone}
                onChange={handleChange}
              />
            </div>

            <div>
              <label>Role</label>
              <input
                type="text"
                name="role"
                value={profile.role}
                disabled
              />
            </div>

            <div>
              <label>Clan</label>
              <input
                type="text"
                name="clan"
                value={profile.clan}
                disabled
              />
            </div>
          </div>

          <button className="primary-btn" onClick={handleSave}>
            Save Profile
          </button>
        </div>
      </div>
    </div>
  );
}

export default Profile;