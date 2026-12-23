import React, { useCallback, useState } from "react";
import { View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { fechaHora } from "../../utils/formato";
import { espacios } from "../../ui/tokens";
import { Skeleton } from "../../components/common/Skeleton";
import { Aparece, Aviso, BotonDegradado, EncabezadoApp, FilaDato, Hoja, Pantalla, TituloSeccion, useDialogos } from "../../components/ui";
import { CATEGORIA_TEXTO, ESTADOS, PASOS } from "./estadosReclamo";
import { useTema } from "../../ui/tema";

/** Seguimiento de un caso: línea de pasos (recibido, en revisión, resuelto), mensaje y respuesta. */
const PantallaReclamoDetalle = () => {
  const { paleta } = useTema();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { confirmar, toast } = useDialogos();
  const id = route.params?.id;
  const [t, setT] = useState<any>(null);
  const [cargando, setCargando] = useState(true);
  const [cerrando, setCerrando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const r = await api.get(`/api/support/${id}`);
      setT(r.data.ticket ?? null);
    } catch {
      setT(null);
    } finally {
      setCargando(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  const cerrar = async () => {
    const ok = await confirmar({
      titulo: "¿Ya se resolvió?",
      mensaje: "Marcaremos tu caso como resuelto. Si vuelve a pasar, puedes escribirnos de nuevo.",
      icono: "checkmark-done-outline",
      textoAceptar: "Sí, está resuelto",
    });
    if (!ok) return;
    setCerrando(true);
    try {
      await api.post(`/api/support/${id}/close`);
      hapticFeedback.success();
      toast({ mensaje: "Marcamos tu caso como resuelto", icono: "checkmark-done" });
      cargar();
    } catch (e: any) {
      toast({ mensaje: e?.response?.data?.message || "No pudimos cerrar el caso", icono: "alert-circle-outline" });
    } finally {
      setCerrando(false);
    }
  };

  const paso = t ? Math.max(0, PASOS.indexOf(t.estado)) : 0;

  return (
    <Pantalla
      angosta
      encabezado={<EncabezadoApp titulo={id ? `Caso #${id}` : "Caso"} subtitulo={t ? CATEGORIA_TEXTO[t.categoria] ?? "Consulta" : "Seguimiento"} onAtras={() => navigation.goBack()} />}
      pie={t && t.estado !== "cerrado" ? <BotonDegradado texto="Ya se resolvió" icono="checkmark-done-outline" onPress={cerrar} cargando={cerrando} /> : undefined}
    >
      {cargando ? (
        <View className="gap-3">
          <Skeleton height={150} className="rounded-tarjeta" />
          <Skeleton height={180} className="rounded-tarjeta" />
        </View>
      ) : !t ? (
        <Aviso icono="alert-circle-outline" mensaje="No encontramos este caso." accion="Volver" onAccion={() => navigation.goBack()} />
      ) : (
        <>
          <Aparece>
            <Hoja>
              <TituloSeccion titulo="Seguimiento" />
              {PASOS.map((p, i) => {
                const e = ESTADOS[p];
                const hecho = i <= paso;
                const ultimo = i === PASOS.length - 1;
                return (
                  <View key={p} className="flex-row" accessible accessibilityLabel={`${e.texto}${hecho ? ", completado" : ", pendiente"}`}>
                    <View className="items-center">
                      <View className={`h-8 w-8 items-center justify-center rounded-full ${hecho ? "bg-marca-fijo" : "bg-linea"}`}>
                        <Ionicons name={hecho ? "checkmark" : e.icono} size={16} color={hecho ? "#FFFFFF" : paleta.gris} />
                      </View>
                      {!ultimo ? <View className={`my-1 w-0.5 flex-1 ${i < paso ? "bg-marca-fijo" : "bg-linea"}`} style={{ minHeight: 22 }} /> : null}
                    </View>
                    <View className="ml-3 flex-1 pb-4">
                      <Text className={`text-[15px] font-bold ${hecho ? "text-tinta" : "text-gris"}`}>{e.texto}</Text>
                      <Text className="text-[12.5px] text-gris">
                        {i === 0
                          ? fechaHora(t.fecha)
                          : i === paso && t.actualizado
                            ? fechaHora(t.actualizado)
                            : hecho
                              ? "Listo"
                              : i === 1
                                ? "Un agente revisará tu caso"
                                : "Te avisaremos cuando se resuelva"}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <Hoja>
              <TituloSeccion titulo="Tu mensaje" />
              <Text className="text-[16px] font-bold text-tinta">{t.asunto}</Text>
              <Text className="mt-2 text-[14.5px] leading-[21px] text-gris">{t.mensaje}</Text>
              <View className="mt-3">
                <FilaDato etiqueta="Tipo" valor={CATEGORIA_TEXTO[t.categoria] ?? "Consulta"} />
                {t.id_transaccion ? <FilaDato etiqueta="Operación" valor={`#${t.id_transaccion}`} /> : null}
                <FilaDato etiqueta="Enviado" valor={fechaHora(t.fecha)} separador={false} />
              </View>
            </Hoja>
          </Aparece>
          <Aparece indice={2}>
            {t.respuesta ? (
              <Hoja className="border-l-4 border-marca">
                <View className="mb-2 flex-row items-center gap-2">
                  <Ionicons name="chatbubble-ellipses" size={18} color={paleta.marca} />
                  <Text className="text-[15px] font-bold text-marca">Respuesta de soporte</Text>
                </View>
                <Text className="text-[14.5px] leading-[21px] text-tinta">{t.respuesta}</Text>
              </Hoja>
            ) : (
              <View className="flex-row items-start gap-2 px-1" style={{ marginTop: -espacios.s }}>
                <Ionicons name="time-outline" size={18} color={paleta.gris} />
                <Text className="flex-1 text-[13px] leading-[18px] text-gris">
                  Solemos responder en menos de 24 horas hábiles. Verás la respuesta aquí y en tus notificaciones.
                </Text>
              </View>
            )}
          </Aparece>
        </>
      )}
    </Pantalla>
  );
};

export default PantallaReclamoDetalle;
