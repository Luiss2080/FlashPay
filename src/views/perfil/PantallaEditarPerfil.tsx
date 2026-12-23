import React, { useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import api from "../../services/api";
import { hapticFeedback } from "../../utils/haptics";
import { espacios } from "../../ui/tokens";
import { Aparece, BotonDegradado, Campo, EncabezadoApp, Hoja, Pantalla, useDialogos } from "../../components/ui";

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Editar nombre, correo y celular de la cuenta. */
const PantallaEditarPerfil = () => {
  const navigation = useNavigation<any>();
  const { avisar } = useDialogos();
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [telefono, setTelefono] = useState("");
  const [intentado, setIntentado] = useState(false);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem("userData").then((g) => {
      const u = g ? JSON.parse(g) : null;
      if (!u) return;
      setNombre(u.nombre || "");
      setCorreo(u.email || "");
      setTelefono(String(u.telefono || "").replace(/\D/g, ""));
    });
  }, []);

  const errores = {
    nombre: nombre.trim().length < 3 ? "Escribe tu nombre completo" : undefined,
    correo: !CORREO.test(correo.trim()) ? "Escribe un correo válido" : undefined,
    telefono: !/^9\d{8}$/.test(telefono) ? "El celular debe tener 9 dígitos y empezar con 9" : undefined,
  };

  const guardar = async () => {
    setIntentado(true);
    if (errores.nombre || errores.correo || errores.telefono) {
      hapticFeedback.warning();
      return;
    }
    setGuardando(true);
    try {
      const r = await api.post("/api/user/update", { nombre: nombre.trim(), email: correo.trim().toLowerCase(), telefono });
      if (r.data.status !== "success") throw new Error(r.data.message);
      const previo = JSON.parse((await AsyncStorage.getItem("userData")) || "{}");
      await AsyncStorage.setItem("userData", JSON.stringify({ ...previo, ...r.data.user }));
      hapticFeedback.success();
      await avisar({ tipo: "exito", titulo: "Perfil actualizado", mensaje: "Tus datos se guardaron correctamente." });
      navigation.goBack();
    } catch (e: any) {
      hapticFeedback.error();
      avisar({
        tipo: "error",
        titulo: "No se pudo guardar",
        mensaje: e?.response?.data?.message || "Puede que ese correo o celular ya esté en uso. Inténtalo de nuevo.",
      });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Editar perfil" subtitulo="Mantén tus datos al día" onAtras={() => navigation.goBack()} />}
      pie={<BotonDegradado texto="Guardar cambios" icono="checkmark" onPress={guardar} cargando={guardando} />}
    >
      <Aparece>
        <Hoja relleno={espacios.xl}>
          <Campo
            etiqueta="Nombre completo"
            icono="person-outline"
            autoComplete="name"
            value={nombre}
            onChangeText={setNombre}
            error={intentado && errores.nombre}
          />
          <Campo
            etiqueta="Correo electrónico"
            icono="mail-outline"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            value={correo}
            onChangeText={setCorreo}
            error={intentado && errores.correo}
          />
          <Campo
            etiqueta="Celular"
            icono="call-outline"
            placeholder="987 654 321"
            keyboardType="phone-pad"
            autoComplete="tel"
            value={telefono}
            onChangeText={(t) => setTelefono(t.replace(/\D/g, "").slice(0, 9))}
            error={intentado && errores.telefono}
          />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
};

export default PantallaEditarPerfil;
