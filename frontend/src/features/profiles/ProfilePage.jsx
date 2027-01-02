import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../shared/api.js";
import { profileFieldsFor } from "../../shared/scenario.js";
import { ErrorMessage, Loading } from "../../shared/Status.jsx";
import { useApi } from "../../shared/useApi.js";
import { useUser } from "../../shared/UserContext.jsx";

export default function ProfilePage() {
  const { user } = useUser();
  const { data: profile, loading, error, reload } = useApi(user ? "/users/me" : null, user?.id);

  if (!user) return <p>Choose an account at the top of the page to see your profile.</p>;
  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error.message} onRetry={reload} />;

  return (
    <>
      <h1>My profile</h1>
      <p>
        {profile.email} · {profile.roles.join(", ")} ·{" "}
        <Link to={"/users/" + profile.id}>See my public profile</Link>
      </p>
      <ProfileForm key={profile.id} profile={profile} />
    </>
  );
}

function ProfileForm({ profile }) {
  const { scenario, updateUser } = useUser();
  const extraFields = profileFieldsFor(scenario, profile);

  const [form, setForm] = useState(() => {
    const start = { name: profile.name, location: profile.location ?? "", bio: profile.bio ?? "" };
    for (const field of extraFields) start[field.name] = profile.attributes[field.name] ?? "";
    return start;
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  function change(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
    setMessage("");
  }

  function validate() {
    const found = {};
    if (form.name.trim() === "") found.name = "Enter your name.";
    else if (form.name.length > 120) found.name = "Use at most 120 characters.";
    for (const [name, value] of Object.entries(form)) {
      if (name !== "name" && value.length > 2000) found[name] = "Use at most 2000 characters.";
    }
    return found;
  }

  async function submit(event) {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    setMessage("");
    if (Object.keys(found).length > 0) return;

    const attributes = {};
    for (const field of extraFields) attributes[field.name] = form[field.name].trim();

    setSaving(true);
    try {
      const result = await apiRequest("/users/me", {
        method: "PATCH",
        userId: profile.id,
        body: { name: form.name.trim(), location: form.location.trim(), bio: form.bio.trim(), attributes },
      });
      updateUser(result.data);
      setMessage("Profile saved.");
    } catch (error) {
      setErrors({ ...error.details, form: error.message });
    } finally {
      setSaving(false);
    }
  }

  const fields = [
    { name: "name", label: "Name" },
    { name: "location", label: "Location" },
    { name: "bio", label: "About me", multiline: true },
    ...extraFields,
  ];

  return (
    <form className="form" onSubmit={submit} noValidate>
      {fields.map((field) => {
        const Input = field.multiline ? "textarea" : "input";
        const error = errors[field.name];
        return (
          <div key={field.name}>
            <label htmlFor={field.name}>{field.label}</label>
            <Input
              id={field.name}
              name={field.name}
              value={form[field.name]}
              onChange={change}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? field.name + "-error" : undefined}
            />
            {error && <p className="field-error" id={field.name + "-error"}>{error}</p>}
          </div>
        );
      })}
      {errors.form && <ErrorMessage message={errors.form} />}
      <button className="primary" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>
      <p role="status">{message}</p>
    </form>
  );
}