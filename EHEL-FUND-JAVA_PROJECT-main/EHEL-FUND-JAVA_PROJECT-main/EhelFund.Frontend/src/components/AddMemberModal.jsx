import { useEffect, useState } from "react";
import axios from "axios";

function AddMemberModal({ onClose, onAdd }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");
  const [status, setStatus] = useState("Active");
  const [address, setAddress] = useState("");

  const [clans, setClans] = useState([]);
  const [clanId, setClanId] = useState("");

  const [subClan, setSubClan] = useState("");
  const [subClans, setSubClans] = useState([]);

  const clanData = {
    Darood: [
      "Mareexaan",
      "Majeerteen",
      "Ogaden",
      "Dhulbahante",
      "Warsangeli",
      "Leelkase",
      "Awrtable",
      "Dishiishe",
    ],

    Hawiye: [
      "Abgaal",
      "Habar Gidir",
      "Murusade",
      "Gaaljecel",
      "Hawadle",
      "Duduble",
      "Ujeejeen",
      "Sheekhaal",
    ],

    Dir: [
      "Gadabuursi",
      "Ciise",
      "Biimaal",
      "Surre",
      "Akisho",
      "Gurgura",
    ],

    Isaaq: [
      "Habar Awal",
      "Habar Jeclo",
      "Garxajis",
      "Arab",
      "Ayuub",
    ],

    "Digil & Mirifle": [
      "Geledi",
      "Tunni",
      "Jiido",
      "Hadame",
      "Garre",
      "Bagadi",
    ],
  };

  useEffect(() => {
    fetchClans();
  }, []);

  const fetchClans = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/clans"
      );

      setClans(res.data);

      // Ha dooran clan default
      setClanId("");
      setSubClan("");
      setSubClans([]);
    } catch (error) {
      console.error(error);
      alert("Failed to load clans.");
    }
  };

  const handleClanChange = (e) => {
    const id = e.target.value;

    setClanId(id);

    const selectedClan = clans.find(
      (c) => c.id === Number(id)
    );

    if (selectedClan) {
      setSubClans(
        clanData[selectedClan.name] || []
      );
    } else {
      setSubClans([]);
    }

    setSubClan("");
  };

  const handleSubmit = async () => {
    if (
      !name ||
      !phone ||
      !gender ||
      !clanId ||
      !subClan
    ) {
      alert("Please fill all required fields.");
      return;
    }

    try {
      await axios.post(
        "http://localhost:5000/api/members",
        {
          name,
          phone,
          gender,
          subClan,
          address,
          status,
          clanId: Number(clanId),
        }
      );

      onAdd();
    } catch (error) {
      console.error(error);
      alert("Failed to save member.");
    }
  };

  return (
    <div className="modal-overlay">
      <div
        className="modal"
        style={{ maxWidth: "700px" }}
      >
        <h2>Add New Member</h2>

        <div className="form-row">
          <input
            placeholder="Full Name"
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
          />

          <input
            placeholder="Phone Number"
            value={phone}
            onChange={(e) =>
              setPhone(e.target.value)
            }
          />
        </div>

        <div className="form-row">
          <select
            value={clanId}
            onChange={handleClanChange}
          >
            <option value="">
              Select Your Clan
            </option>

            {clans.map((clan) => (
              <option
                key={clan.id}
                value={clan.id}
              >
                {clan.name}
              </option>
            ))}
          </select>

          <select
            value={subClan}
            onChange={(e) =>
              setSubClan(e.target.value)
            }
            disabled={!clanId}
          >
            <option value="">
              Select Your Sub Clan
            </option>

            {subClans.map((item) => (
              <option
                key={item}
                value={item}
              >
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <select
            value={gender}
            onChange={(e) =>
              setGender(e.target.value)
            }
          >
            <option value="">
              Select Gender
            </option>

            <option value="Male">
              Male
            </option>

            <option value="Female">
              Female
            </option>
          </select>

          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value)
            }
          >
            <option value="Active">
              Active
            </option>

            <option value="Inactive">
              Inactive
            </option>
          </select>
        </div>

        <textarea
          rows="3"
          placeholder="Address (Optional)"
          value={address}
          onChange={(e) =>
            setAddress(e.target.value)
          }
        />

        <div className="modal-buttons">
          <button
            className="btn"
            onClick={handleSubmit}
          >
            Add Member
          </button>

          <button
            className="btn-danger"
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddMemberModal;