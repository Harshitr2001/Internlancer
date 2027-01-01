import Field from "./Field";

export default function AccountFields({ errors, user = {}, passwordHint, passwordRequired }) {
  return (
    <>
      <div className="form__row">
        <Field
          label="First name"
          name="first_name"
          autoComplete="given-name"
          defaultValue={user.first_name}
          error={errors.first_name}
          required
        />
        <Field
          label="Last name"
          name="last_name"
          autoComplete="family-name"
          defaultValue={user.last_name}
          error={errors.last_name}
          required
        />
      </div>
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={user.email}
        error={errors.email}
        required
      />
      <Field
        label={passwordRequired ? "Password" : "New password (optional)"}
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        hint={passwordHint}
        error={errors.password}
        required={passwordRequired}
      />
    </>
  );
}
