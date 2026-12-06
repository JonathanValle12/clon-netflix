"use client";

import { ROUTES } from "@/lib/config";
import { useAuthStore } from "@/store/auth-store";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useState } from "react";
import styles from "@/styles/auth/LoginForm.module.css";
import { MdHighlightOff } from "react-icons/md";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FieldErrors {
    email?: string;
    password?: string;
}

function validate(email: string, password: string): FieldErrors {
    const errors: FieldErrors = {};
    if (!EMAIL_REGEX.test(email)) errors.email = "Introduce un email válido";
    if (password.length < 4 || password.length > 60) errors.password = "La contraseña debe tener entre 4 y 60 caracteres";
    return errors;
}

interface FieldProps {
    id: string;
    type: string;
    label: string;
    autoComplete: string;
    value: string;
    error?: string;
    onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

function Field({ id, label, error, ...inputProps }: FieldProps) {
    return (
        <div>
            <div className={`${styles.control} ${error ? styles.invalid : ""}`}>
                <input id={id} placeholder=" " className={styles.input} aria-invalid={Boolean(error)} {...inputProps} />
                <label htmlFor={id} className={styles.label}>
                    {label}
                </label>
            </div>
            {error && (
                <p className={styles.error}>
                    <MdHighlightOff aria-hidden="true" />
                    {error}
                </p>
            )}
        </div>
    );
}

export function LoginForm() {
    const router = useRouter();
    const login = useAuthStore((state) => state.login);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [remember, setRemember] = useState(true);
    const [errors, setErrors] = useState<FieldErrors>({});

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const found = validate(email.trim(), password);
        setErrors(found);
        if (found.email || found.password) return;

        login(email.trim(), remember);
        router.push(ROUTES.profiles);
    };

    return (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <h1>Iniciar sesión</h1>

            <Field
                id="login-email"
                type="email"
                label="Email"
                autoComplete="email"
                value={email}
                error={errors.email}
                onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((prev) => ({ ...prev, email: undefined }));
                }}
            />
            <Field
                id="login-password"
                type="password"
                label="Contraseña"
                autoComplete="current-password"
                value={password}
                error={errors.password}
                onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors((prev) => ({ ...prev, password: undefined }));
                }}
            />

            <button type="submit" className={`btn btn-brand ${styles.submit}`}>
                Iniciar sesión
            </button>

            <label className={styles.remember}>
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                Recordarme
            </label>

            <p className={styles.hint}>
                Login simulado: cualquier email válido y una contraseña de 4 a 60 caracteres sirven.
            </p>
        </form>
    );
}