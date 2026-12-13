"use client"

import { DEFAULT_AVATAR_ID } from "@/lib/avatars";
import type { CardSize, ProfileInput } from "@/types/user";
import { FormEvent, useState } from "react";
import { ProfileAvatar } from "./ProfileAvatar";
import { AvatarPicker } from "./AvatarPicker";
import { Media } from "@/types/media";
import { DEFAULT_SETTINGS } from "@/store/profile-store";
import { Logo } from "../ui/Logo";
import { ROUTES } from "@/lib/config";
import { MdAnimation, MdArrowBack, MdDeleteOutline, MdFace, MdHistory, MdLockOutline, MdLogout, MdMailOutline, MdManageHistory, MdChildCare, MdOutlineSlowMotionVideo, MdViewModule } from "react-icons/md";
import styles from "@/styles/profiles/Settings.module.css";
import { cn, mediaKey } from "@/lib/utils";
import { SettingsRow } from "./SettingsRow";
import { Toggle } from "../ui/Toggle";
import { getImageUrl } from "@/lib/tmdb/images";
import Image from "next/image";
import { SegmentedControl } from "../ui/SegmentedControl";
import { useAuthStore } from "@/store/auth-store";

type Section = "avatar" | "pin" | "history" | "cardSize";

interface ProfileFormProps {
    title: string;
    initialValues?: ProfileInput;
    history?: Media[];
    showAccount?: boolean;
    canBeKids?: boolean;
    onSubmit: (values: ProfileInput) => void;
    onCancel: () => void;
    onDelete?: () => void;
    onClearHistory?: () => void;
}

interface FormErrors {
    name?: string;
    pin?: string;
}

const PIN_REGEX = /^\d{4}$/;

const CARD_SIZES: { value: CardSize; label: string }[] = [
    { value: "small", label: "Pequeño" },
    { value: "medium", label: "Mediano" },
    { value: "large", label: "Grande" }
];

export function ProfileForm({
    title,
    initialValues,
    history,
    showAccount = false,
    canBeKids = true,
    onSubmit,
    onCancel,
    onDelete,
    onClearHistory
}: ProfileFormProps) {
    const initial = { name: "", avatarId: DEFAULT_AVATAR_ID, ...DEFAULT_SETTINGS, ...initialValues };

    const [name, setName] = useState(initial.name);
    const [avatarId, setAvatarId] = useState(initial.avatarId);
    const [pinEnabled, setPinEnabled] = useState(Boolean(initial.pin));
    const [pin, setPin] = useState(initial.pin ?? "");
    const [autoplay, setAutoplay] = useState(initial.autoplay);
    const [cardSize, setCardSize] = useState(initial.cardSize);
    const [reduceMotion, setReduceMotion] = useState(initial.reduceMotion);
    const [saveHistory, setSaveHistory] = useState(initial.saveHistory);
    const [kids, setKids] = useState(initial.kids);
    const isKids = canBeKids && kids;
    const [openSection, setOpenSection] = useState<Section | null>(null);
    const [errors, setErrors] = useState<FormErrors>({});
    const [confirmDelete, setConfirmDelete] = useState(false);

    const toggleSection = (section: Section) => setOpenSection((current) => (current === section ? null : section));
    const cardSizeLabel = CARD_SIZES.find((size) => size.value === cardSize)?.label;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const trimmedName = name.trim();
        const found: FormErrors = {};
        if (!trimmedName) found.name = "Escribe un nombre para el perfil.";
        if (pinEnabled && !PIN_REGEX.test(pin)) found.pin = "El PIN debe tener 4 cifras.";

        setErrors(found);
        if (found.pin) setOpenSection("pin");
        if (found.name || found.pin) return;

        onSubmit({
            name: trimmedName,
            avatarId,
            pin: pinEnabled ? pin : null,
            autoplay,
            cardSize,
            reduceMotion,
            saveHistory,
            kids: isKids
        });
    };

    return (
        <div className={styles.page}>
            <header className={styles.topbar}>
                <div className={styles.topbarInner}>
                    <Logo href={ROUTES.profiles} />
                </div>
            </header>

            <form className={styles.body} onSubmit={handleSubmit} noValidate>
                <button type="button" className={styles.back} onClick={onCancel} aria-label="Volver">
                    <MdArrowBack />
                </button>
                <h1 className={styles.title}>{title}</h1>

                <div className={styles.card}>
                    <div className={styles.identity}>
                        <ProfileAvatar avatarId={avatarId} kids={isKids} size={88} alt="Avatar del perfil" />
                        <div className={styles.field}>
                            <label htmlFor="profile-name" className={styles.fieldLabel}>Nombre del perfil</label>
                            <input
                                id="profile-name"
                                className={cn(styles.input, errors.name && styles.inputError)}
                                maxLength={20}
                                value={name}
                                onChange={(e) => {
                                    setName(e.target.value);
                                    setErrors((prev) => ({ ...prev, name: undefined }));
                                }} />

                            {errors.name && <p className={styles.error}>{errors.name}</p>}
                        </div>
                    </div>
                    {!isKids && (
                        <SettingsRow
                            icon={MdFace}
                            title="Avatar"
                            description="Elige la imagen de tu perfil"
                            expanded={openSection === "avatar"}
                            onToggle={() => toggleSection("avatar")}>
    
                            <AvatarPicker value={avatarId} onChange={setAvatarId} />
                        </SettingsRow>
                    )}
                    <SettingsRow
                        icon={MdChildCare}
                        title="Perfil infantil"
                        description={canBeKids
                            ? "Solo series y películas para niños y familia"
                            : "El perfil principal no puede ser infantil"}
                        action={canBeKids && <Toggle checked={kids} onChange={setKids} label="Perfil infantil" />} />
                </div>

                <h2 className={styles.sectionTitle}>Seguridad</h2>
                <div className={styles.card}>
                    <SettingsRow
                        icon={MdLockOutline}
                        title="Bloqueo de perfil"
                        description={pinEnabled ? "Se requiere un PIN para acceder a este perfil" : "Cualquiera puede acceder a este perfil"}
                        expanded={openSection === "pin"}
                        onToggle={() => toggleSection("pin")}>

                        <div className={styles.inline}>
                            <Toggle checked={pinEnabled} onChange={setPinEnabled} label="Pedir PIN" />
                            <span>Pedir un PIN al elegir este perfil</span>
                        </div>
                        {pinEnabled && (
                            <div className={styles.field}>
                                <label htmlFor="profile-pin" className={styles.fieldLabel}>PIN de 4 cifras</label>
                                <input
                                    id="profile-pin"
                                    className={cn(styles.input, styles.pinInput, errors.pin && styles.inputError)}
                                    inputMode="numeric"
                                    maxLength={4}
                                    value={pin}
                                    onChange={(e) => {
                                        setPin(e.target.value.replace(/\D/g, ""));
                                        setErrors((prev) => ({ ...prev, pin: undefined }));
                                    }} />
                                {errors.pin && <p className={styles.error}>{errors.pin}</p>}
                            </div>
                        )}
                    </SettingsRow>
                </div>

                <h2 className={styles.sectionTitle}>Reproducción</h2>
                <div className={styles.card}>
                    <SettingsRow
                        icon={MdOutlineSlowMotionVideo}
                        title="Reproducción automática de tráilers"
                        description="Los tráilers del inicio, la vista previa y la ficha empiezan solos"
                        action={<Toggle checked={autoplay} onChange={setAutoplay} label="Reproducción automática" />} />

                    <SettingsRow
                        icon={MdManageHistory}
                        title="Guardar historial de tráilers"
                        description={saveHistory ? "Los tráilers que veas se guardan en tu historial" : "Los tráilers que veas no se guardarán"}
                        action={<Toggle checked={saveHistory} onChange={setSaveHistory} label="Guardar historial" />} />

                    {history && (
                        <SettingsRow
                            icon={MdHistory}
                            title="Historial de tráilers"
                            description={history.length === 1 ? "1 tráiler visto" : `${history.length} tráilers vistos`}
                            expanded={openSection === "history"}
                            onToggle={() => toggleSection("history")}>

                            {history.length === 0 ? (
                                <p className={styles.muted}>Todavía no has visto ningún tráiler.</p>
                            ) : (
                                <>
                                    <ul className={styles.history}>
                                        {history.map((media) => {
                                            const thumb = getImageUrl(media.backdropPath, "w300") ?? getImageUrl(media.posterPath, "w185");

                                            return (
                                                <li key={mediaKey(media)}>
                                                    <span className={styles.thumb}>{thumb && <Image src={thumb} alt="" fill sizes="80px" />}</span>
                                                    <span className={styles.historyText}>
                                                        <strong>{media.title}</strong>
                                                        <span className={styles.muted}>
                                                            {media.type === "tv" ? "Serie" : "Película"}
                                                            {media.year && ` · ${media.year}`}
                                                        </span>
                                                    </span>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                    <button type="button" className={styles.secondary} onClick={onClearHistory}>Borrar historial</button>
                                </>
                            )}
                        </SettingsRow>
                    )}
                </div>

                <h2 className={styles.sectionTitle}>Personalización</h2>
                <div className={styles.card}>
                    <SettingsRow
                        icon={MdViewModule}
                        title="Tamaño de las tarjetas"
                        description={`${cardSizeLabel} · cómo se ven las películas en las filas y cuadrículas`}
                        expanded={openSection === "cardSize"}
                        onToggle={() => toggleSection("cardSize")}>

                        <SegmentedControl value={cardSize} options={CARD_SIZES} onChange={setCardSize} label="Tamaño de las tarjetas" />
                        <div className={cn(styles.sizePreview, styles[cardSize])} aria-hidden="true">
                            <span />
                            <span />
                            <span />
                            <span />
                            <span />
                        </div>
                    </SettingsRow>
                    <SettingsRow
                        icon={MdAnimation}
                        title="Reducir animaciones"
                        description="Quita el zoom, las transiciones y los tráilers automáticos"
                        action={<Toggle checked={reduceMotion} onChange={setReduceMotion} label="Reducir animaciones" />} />
                </div>

                {showAccount && <AccountCard />}

                <div className={styles.actions}>
                    <button type="submit" className={styles.primary}>Guardar</button>
                    <button type="button" className={styles.secondary} onClick={onCancel}>Cancelar</button>
                </div>

                {onDelete && (
                    <div className={styles.card}>
                        <SettingsRow
                            icon={MdDeleteOutline}
                            title="Eliminar perfil"
                            description="Se borrarán su lista y su historial"
                            danger
                            expanded={confirmDelete}
                            onToggle={() => setConfirmDelete((value) => !value)}>
                            <p>¿Seguro que quieres eliminar este perfil? Esta acción no se puede deshacer.</p>
                            <div className={styles.actions}>
                                <button type="button" className={styles.dangerButton} onClick={onDelete}>Eliminar perfil</button>
                                <button type="button" className={styles.secondary} onClick={() => setConfirmDelete(false)}>Cancelar</button>
                            </div>
                        </SettingsRow>
                    </div>
                )}
            </form>
        </div>
    )
}

function AccountCard() {
    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);

    return (
        <>
            <h2 className={styles.sectionTitle}>Cuenta</h2>
            <div className={styles.card}>
                <SettingsRow icon={MdMailOutline} title="Email" description={user?.email} />
                <SettingsRow
                    icon={MdLogout}
                    title="Cerrar sesión"
                    description="Vuelve a la pantalla de inicio"
                    action={
                        <button type="button" className={styles.secondary} onClick={logout}>
                            Cerrar sesión
                        </button>
                    }
                />
            </div>
        </>
    );
}
