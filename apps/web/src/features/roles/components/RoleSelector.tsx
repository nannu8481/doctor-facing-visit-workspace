import type { UserRole } from "../../../types/workspace";

type RoleSelectorProps = {
  role: UserRole;
  onChange: (role: UserRole) => void;
};

const RoleSelector = ({ role, onChange }: RoleSelectorProps) => {
  return (
    <section className="panel">
      <div className="panel__header">
        <p className="panel__eyebrow">Role Context</p>
        <h2>Access simulation</h2>
        <p>
          Backend enforcement uses the <code>x-user-role</code> request header.
          The UI mirrors those restrictions for clarity, but the API remains the
          source of truth.
        </p>
      </div>

      <div className="role-switch">
        <button
          type="button"
          className={role === "doctor" ? "role-switch__button is-active" : "role-switch__button"}
          onClick={() => onChange("doctor")}
        >
          Doctor
        </button>
        <button
          type="button"
          className={role === "non-clinical" ? "role-switch__button is-active" : "role-switch__button"}
          onClick={() => onChange("non-clinical")}
        >
          Non-clinical User
        </button>
      </div>
    </section>
  );
};

export { RoleSelector };

