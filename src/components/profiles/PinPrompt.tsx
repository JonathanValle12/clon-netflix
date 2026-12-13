"use client"

import { useModalBehavior } from "@/hooks/use-modal-behavior";
import { Profile } from "@/types/user";
import { useState } from "react";
import { MdClose } from "react-icons/md";
import { ProfileAvatar } from "./ProfileAvatar";
import { cn } from "@/lib/utils";
import styles from "@/styles/profiles/PinPrompt.module.css";

const PIN_LENGTH = 4;

interface PinPromptProps {
    profile: Profile;
    onSuccess: () => void;
    onCancel: () => void;
}

export function PinPrompt({ profile, onSuccess, onCancel }: PinPromptProps) {
    const [value, setValue] = useState("");
    const [error, setError] = useState(false);

    useModalBehavior(true, onCancel);

    const handleChange = (raw: string) => {
        const digits = raw.replace(/\D/g, "").slice(0, PIN_LENGTH);
        setValue(digits);
        setError(false);

        if (digits.length === PIN_LENGTH) {
            if (digits === profile.pin) {
                onSuccess();
            } else {
                setError(true);
                setValue("");
            }
        }
    };

    return (
        <div className={styles.overlay} role="dialog" aria-modal="true" aria-label={`PIN de ${profile.name}`}>
            <button type="button" className={styles.close} onClick={onCancel} aria-label="Cerrar">
                <MdClose />
            </button>
            <ProfileAvatar avatarId={profile.avatarId} kids={profile.kids} size={72} alt={profile.name} />
            <p className={styles.status}>Bloqueo de perfil activado.</p>
            <h2 className={styles.title}>Introduce tu PIN para acceder a este perfil.</h2>

            <div className={cn(styles.boxes, error && styles.shake)}>
                {Array.from({ length: PIN_LENGTH }, (_, index) => (
                    <span key={index} className={cn(styles.box, index === value.length && styles.current, error && styles.boxError)}>
                        {value[index] ? "•" : ""}
                    </span>
                ))}
                <input 
                    className={styles.input}
                    value={value}
                    onChange={(e) => handleChange(e.target.value)}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    aria-label="PIN de 4 cifras"
                    autoFocus/>
            </div>

            <p className={styles.error} role="alert">{error ? "PIN incorrecto. Inténtalo de nuevo." : ""}</p>
        </div>
    )
}
