// src/screens/history/ClinicalHistoryScreen.tsx
import React, {
  useState,
  useContext,
  useRef,
  useEffect,
} from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
  Animated,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { AuthContext } from '@/src/context/AuthContext';
import api from '@/src/api/client';

const FONT_FAMILY =
  '"Söhne", "Circular Std", "Poppins", system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif';

const URBAN_SERVICES_OPTIONS = ['Urbano', 'Suburbano', 'Rural'];
const HYGIENIC_OPTIONS = ['Buenos', 'Regulares', 'Malos'];
const DIET_OPTIONS = ['Equilibrada', 'Alta en grasa', 'Alta en carbohidratos', 'Desordenada'];
const ZOONOSIS_OPTIONS = ['No convive con animales', 'Mascotas en casa', 'Animales de granja'];
const TRANSFUSION_OPTIONS = ['Nunca', 'Hace < 1 año', 'Hace 1-5 años', 'Hace > 5 años'];
const PHYSICAL_ACTIVITY_OPTIONS = ['Nula', 'Ocasional', '3 veces/semana', 'Diaria'];

const ClinicalHistoryScreen = () => {
  const { user, setUser } = useContext(AuthContext);
  const router = useRouter();
  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    // Datos personales
    full_name: user?.name || '',
    age: '',
    birth_date: '',
    gender: '',
    phone: '',

    // Antecedentes médicos personales (sí/no + cuál)
    diabetes: '',
    diabetes_detail: '',
    hypertension: '',
    hypertension_detail: '',
    asthma: '',
    asthma_detail: '',
    epilepsy: '',
    epilepsy_detail: '',
    cardiopathies: '',
    cardiopathies_detail: '',
    cancer: '',
    cancer_detail: '',
    covid19: '',
    covid19_detail: '',
    mental_illness: '',
    mental_illness_detail: '',
    other_diseases: '',
    other_diseases_detail: '',

    // Antecedentes personales no patológicos
    urban_services: '',
    hygienic_habits: '',
    diet_habits: '',
    zoonosis: '',
    blood_transfusions: '',

    // Hábitos
    smoke: '',
    smoke_detail: '',
    alcohol: '',
    alcohol_detail: '',
    physical_activity: '',
    psychological_state: '',

    // Historia gineco-obstétrica
    pregnant_ever: '',
    menarca: '',
    gesta: '',
    partos: '',
    abortos: '',
    cesareas: '',
    last_birth_date: '',
    last_menstruation_date: '',
    planning_methods: '',

    // Vacunas
    vaccinated_covid: '',
    other_vaccines: '',

    // Medicación actual
    current_medications: '',

    // Comentarios finales
    comments: '',

    // Contacto de emergencia
    emergency_name: '',
    emergency_phone: '',
    emergency_relation: '',
  });

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  // Animación suave entre pasos
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const translateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fadeAnim.setValue(0);
    translateAnim.setValue(12);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(translateAnim, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start();
  }, [step, fadeAnim, translateAnim]);

  const nextStep = () => setStep(prev => Math.min(prev + 1, 3));
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  const handleSubmit = async () => {
    try {
      const res = await api.post('/me/history', form);
      const updatedUser = res.data.user;
      setUser(updatedUser);

      Alert.alert(
        'Listo',
        'Tu historia clínica se guardó correctamente.',
        [
          {
            text: 'Continuar',
            onPress: () => {
              router.replace('/'); // Ir al home / tabs
            },
          },
        ],
      );
    } catch (e) {
      console.log(e);
      Alert.alert('Error', 'No se pudo guardar la historia clínica. Intenta de nuevo.');
    }
  };

  const renderStepContent = () => {
    if (step === 1) {
      return (
        <>
          <SectionTitle title="Datos personales" />
          <Input
            label="Nombre completo"
            value={form.full_name}
            onChangeText={v => handleChange('full_name', v)}
          />
          <Input
            label="Edad"
            keyboardType="numeric"
            value={form.age}
            onChangeText={v => handleChange('age', v)}
          />

          {/* Fecha de nacimiento con picker nativo */}
          <DateField
            label="Fecha de nacimiento"
            value={form.birth_date}
            onChange={(v) => {
              handleChange('birth_date', v);

              // Calcular edad automáticamente
              const [dd, mm, yyyy] = v.split('/');
              const year = parseInt(yyyy, 10);
              const month = parseInt(mm, 10) - 1;
              const day = parseInt(dd, 10);
              if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
                const birthDate = new Date(year, month, day);
                const today = new Date();
                let age = today.getFullYear() - birthDate.getFullYear();
                const mDiff = today.getMonth() - birthDate.getMonth();
                if (mDiff < 0 || (mDiff === 0 && today.getDate() < birthDate.getDate())) {
                  age--;
                }
                if (!isNaN(age) && age >= 0 && age <= 120) {
                  handleChange('age', String(age));
                }
              }
            }}
            maxToday
          />

          {/* Sexo como select (chips) */}
          <GenderChips
            value={form.gender}
            onChange={(g) => handleChange('gender', g)}
          />

          <Input
            label="Teléfono de contacto"
            value={form.phone}
            onChangeText={v => handleChange('phone', v)}
            keyboardType="phone-pad"
          />

          <View style={styles.divider} />

          <SectionTitle title="Antecedentes médicos personales" />

          <YesNoField
            label="Diabetes"
            value={form.diabetes}
            onChange={v => handleChange('diabetes', v)}
            detail={form.diabetes_detail}
            onChangeDetail={v => handleChange('diabetes_detail', v)}
          />
          <YesNoField
            label="Hipertensión"
            value={form.hypertension}
            onChange={v => handleChange('hypertension', v)}
            detail={form.hypertension_detail}
            onChangeDetail={v => handleChange('hypertension_detail', v)}
          />
          <YesNoField
            label="Asma"
            value={form.asthma}
            onChange={v => handleChange('asthma', v)}
            detail={form.asthma_detail}
            onChangeDetail={v => handleChange('asthma_detail', v)}
          />
          <YesNoField
            label="Epilepsia"
            value={form.epilepsy}
            onChange={v => handleChange('epilepsy', v)}
            detail={form.epilepsy_detail}
            onChangeDetail={v => handleChange('epilepsy_detail', v)}
          />
          <YesNoField
            label="Cardiopatías"
            value={form.cardiopathies}
            onChange={v => handleChange('cardiopathies', v)}
            detail={form.cardiopathies_detail}
            onChangeDetail={v => handleChange('cardiopathies_detail', v)}
          />
          <YesNoField
            label="Cáncer"
            value={form.cancer}
            onChange={v => handleChange('cancer', v)}
            detail={form.cancer_detail}
            onChangeDetail={v => handleChange('cancer_detail', v)}
          />
          <YesNoField
            label="COVID-19"
            value={form.covid19}
            onChange={v => handleChange('covid19', v)}
            detail={form.covid19_detail}
            onChangeDetail={v => handleChange('covid19_detail', v)}
          />
          <YesNoField
            label="Enfermedades mentales"
            value={form.mental_illness}
            onChange={v => handleChange('mental_illness', v)}
            detail={form.mental_illness_detail}
            onChangeDetail={v => handleChange('mental_illness_detail', v)}
          />
          <YesNoField
            label="Otras enfermedades"
            value={form.other_diseases}
            onChange={v => handleChange('other_diseases', v)}
            detail={form.other_diseases_detail}
            onChangeDetail={v => handleChange('other_diseases_detail', v)}
          />
        </>
      );
    }

    if (step === 2) {
      return (
        <>
          <SectionTitle title="Antecedentes personales no patológicos" />
          <OptionChips
            label="Servicios de urbanización"
            value={form.urban_services}
            onChange={v => handleChange('urban_services', v)}
            options={URBAN_SERVICES_OPTIONS}
          />
          <OptionChips
            label="Hábitos higiénicos"
            value={form.hygienic_habits}
            onChange={v => handleChange('hygienic_habits', v)}
            options={HYGIENIC_OPTIONS}
          />
          <OptionChips
            label="Hábitos dietéticos"
            value={form.diet_habits}
            onChange={v => handleChange('diet_habits', v)}
            options={DIET_OPTIONS}
          />
          <OptionChips
            label="Zoonosis"
            value={form.zoonosis}
            onChange={v => handleChange('zoonosis', v)}
            options={ZOONOSIS_OPTIONS}
          />
          <OptionChips
            label="Transfusiones sanguíneas"
            value={form.blood_transfusions}
            onChange={v => handleChange('blood_transfusions', v)}
            options={TRANSFUSION_OPTIONS}
          />

          <View style={styles.divider} />

          <SectionTitle title="Hábitos" />
          <YesNoField
            label="¿Fuma?"
            value={form.smoke}
            onChange={v => handleChange('smoke', v)}
            detail={form.smoke_detail}
            onChangeDetail={v => handleChange('smoke_detail', v)}
            detailPlaceholder="Frecuencia, cantidad, desde cuándo"
          />
          <YesNoField
            label="¿Consume alcohol?"
            value={form.alcohol}
            onChange={v => handleChange('alcohol', v)}
            detail={form.alcohol_detail}
            onChangeDetail={v => handleChange('alcohol_detail', v)}
            detailPlaceholder="Frecuencia, cantidad"
          />
          <OptionChips
            label="Actividad física"
            value={form.physical_activity}
            onChange={v => handleChange('physical_activity', v)}
            options={PHYSICAL_ACTIVITY_OPTIONS}
          />

          <View style={styles.divider} />

          <SectionTitle title="Estado psicológico" />
          <Input
            label="Estado psicológico actual"
            value={form.psychological_state}
            onChangeText={v => handleChange('psychological_state', v)}
            multiline
            placeholder="Ansiedad, depresión, estrés, cambios recientes, etc."
          />
        </>
      );
    }

    // Paso 3
    return (
      <>
        {/* Solo mostrar historia gineco-obstétrica si es Femenino */}
        {form.gender === 'Femenino' && (
          <>
            <SectionTitle title="Historia gineco-obstétrica (si aplica)" />
            <YesNoField
              label="¿Ha estado embarazada?"
              value={form.pregnant_ever}
              onChange={v => handleChange('pregnant_ever', v)}
            />
            <View style={styles.inlineRow}>
              <SmallInput
                label="Menarca"
                placeholder="Edad"
                value={form.menarca}
                onChangeText={v => handleChange('menarca', v)}
                keyboardType="numeric"
              />
              <SmallInput
                label="Gesta"
                value={form.gesta}
                onChangeText={v => handleChange('gesta', v)}
                keyboardType="numeric"
              />
              <SmallInput
                label="Partos"
                value={form.partos}
                onChangeText={v => handleChange('partos', v)}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.inlineRow}>
              <SmallInput
                label="Abortos"
                value={form.abortos}
                onChangeText={v => handleChange('abortos', v)}
                keyboardType="numeric"
              />
              <SmallInput
                label="Cesáreas"
                value={form.cesareas}
                onChangeText={v => handleChange('cesareas', v)}
                keyboardType="numeric"
              />
            </View>

            <DateField
              label="Fecha de último parto"
              value={form.last_birth_date}
              onChange={v => handleChange('last_birth_date', v)}
            />

            <DateField
              label="Fecha de última menstruación (FUM)"
              value={form.last_menstruation_date}
              onChange={v => handleChange('last_menstruation_date', v)}
            />

            <Input
              label="Métodos de planificación familiar"
              value={form.planning_methods}
              onChangeText={v => handleChange('planning_methods', v)}
              placeholder="Especifique"
            />

            <View style={styles.divider} />
          </>
        )}

        <SectionTitle title="Vacunas" />
        <YesNoField
          label="¿Vacunado contra COVID-19?"
          value={form.vaccinated_covid}
          onChange={v => handleChange('vaccinated_covid', v)}
        />
        <Input
          label="Otras vacunas recientes"
          value={form.other_vaccines}
          onChangeText={v => handleChange('other_vaccines', v)}
          placeholder="Influenza, tétanos, hepatitis, etc."
        />

        <View style={styles.divider} />

        <SectionTitle title="Medicación actual" />
        <Input
          label="Especifique medicamentos, dosis y frecuencia"
          value={form.current_medications}
          onChangeText={v => handleChange('current_medications', v)}
          multiline
        />

        <View style={styles.divider} />

        <SectionTitle title="Comentarios finales" />
        <Input
          label="Observaciones adicionales"
          value={form.comments}
          onChangeText={v => handleChange('comments', v)}
          multiline
        />

        <View style={styles.divider} />

        <SectionTitle title="Contacto de emergencia" />
        <Input
          label="Nombre"
          value={form.emergency_name}
          onChangeText={v => handleChange('emergency_name', v)}
        />
        <Input
          label="Teléfono"
          value={form.emergency_phone}
          onChangeText={v => handleChange('emergency_phone', v)}
          keyboardType="phone-pad"
        />
        <Input
          label="Relación"
          value={form.emergency_relation}
          onChangeText={v => handleChange('emergency_relation', v)}
        />
      </>
    );
  };

  return (
    <View style={styles.container}>
      {/* Encabezado propio */}
      <View style={styles.header}>
        <Text style={styles.brand}>MiDoctor Online</Text>
        <Text style={styles.title}>Historia clínica inicial</Text>
        <Text style={styles.subtitle}>
          Esta información se llena solo la primera vez y ayuda a que tu médico te conozca mejor.
        </Text>

        <View style={styles.stepPills}>
          {[1, 2, 3].map(s => (
            <View
              key={s}
              style={[
                styles.stepPill,
                step === s && styles.stepPillActive,
              ]}
            >
              <Text style={step === s ? styles.stepPillTextActive : styles.stepPillText}>
                {s}
              </Text>
            </View>
          ))}

          <View style={styles.stepInfo}>
            <Text style={styles.stepInfoText}>
              Paso {step} de 3
            </Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: translateAnim }],
          }}
        >
          {renderStepContent()}
        </Animated.View>
      </ScrollView>

      <View style={styles.footer}>
        {step > 1 && (
          <TouchableOpacity style={styles.secondaryButton} onPress={prevStep}>
            <Text style={styles.secondaryButtonText}>Regresar</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={step < 3 ? nextStep : handleSubmit}
          activeOpacity={0.9}
        >
          <Text style={styles.primaryButtonText}>
            {step < 3 ? 'Continuar' : 'Guardar y continuar'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

/* ==== COMPONENTES REUSABLES ==== */

const SectionTitle = ({ title }: { title: string }) => (
  <Text style={styles.sectionTitle}>{title}</Text>
);

const Input = ({
  label,
  multiline,
  ...props
}: any) => (
  <View style={styles.inputGroup}>
    <Text style={styles.inputLabel}>{label}</Text>
    <TextInput
      style={[styles.input, multiline && styles.inputMultiline]}
      placeholderTextColor="#9CA3AF"
      multiline={multiline}
      {...props}
    />
  </View>
);

const SmallInput = (props: any) => (
  <View style={styles.smallInputGroup}>
    <Text style={styles.inputLabel}>{props.label}</Text>
    <TextInput
      style={styles.smallInput}
      placeholderTextColor="#9CA3AF"
      {...props}
    />
  </View>
);

/** 🔹 Select de sexo (Femenino / Masculino) */
const GenderChips = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) => (
  <View style={styles.inputGroup}>
    <Text style={styles.inputLabel}>Sexo</Text>
    <View style={styles.genderRow}>
      {['Femenino', 'Masculino'].map(opt => (
        <TouchableOpacity
          key={opt}
          style={[
            styles.genderChip,
            value === opt && styles.genderChipActive,
          ]}
          onPress={() => onChange(opt)}
        >
          <Text style={value === opt ? styles.genderChipTextActive : styles.genderChipText}>
            {opt}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  </View>
);

/**
 * DateField: picker nativo con fondo negro atrás
 * para que se vea bien en iOS (texto blanco).
 */
const DateField = ({
  label,
  value,
  onChange,
  maxToday = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  maxToday?: boolean;
}) => {
  const [show, setShow] = useState(false);

  const parseToDate = () => {
    if (!value) return new Date();
    const [dd, mm, yyyy] = value.split('/');
    const year = parseInt(yyyy, 10);
    const month = parseInt(mm, 10) - 1;
    const day = parseInt(dd, 10);
    if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
      return new Date(year, month, day);
    }
    return new Date();
  };

  const [pickerDate, setPickerDate] = useState<Date>(parseToDate);

  const handleChangeDate = (_event: any, selectedDate?: Date) => {
    if (Platform.OS !== 'ios') {
      setShow(false);
    }

    if (selectedDate) {
      setPickerDate(selectedDate);
      const day = String(selectedDate.getDate()).padStart(2, '0');
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const year = selectedDate.getFullYear();
      const formatted = `${day}/${month}/${year}`;
      onChange(formatted);
    }
  };

  return (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>

      <TouchableOpacity
        style={[styles.input, { justifyContent: 'center' }]}
        activeOpacity={0.7}
        onPress={() => {
          setPickerDate(parseToDate());
          setShow(true);
        }}
      >
        <Text style={{ color: value ? '#0f172a' : '#9CA3AF', fontSize: 14 }}>
          {value || 'Selecciona una fecha'}
        </Text>
      </TouchableOpacity>

      {show && (
        <View style={styles.datePickerWrapper}>
          <DateTimePicker
            value={pickerDate}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleChangeDate}
            maximumDate={maxToday ? new Date() : undefined}
            style={{ alignSelf: 'stretch' }}
          />
          {Platform.OS === 'ios' && (
            <TouchableOpacity
              style={styles.datePickerDone}
              onPress={() => setShow(false)}
            >
              <Text style={styles.datePickerDoneText}>Listo</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
};

const YesNoField = ({
  label,
  value,
  onChange,
  detail,
  onChangeDetail,
  detailPlaceholder = '¿Cuál?',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  detail?: string;
  onChangeDetail?: (v: string) => void;
  detailPlaceholder?: string;
}) => (
  <View style={styles.inputGroup}>
    <View style={styles.yesNoRow}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={styles.yesNoButtons}>
        <TouchableOpacity
          style={[
            styles.yesNoButton,
            value === 'si' && styles.yesNoButtonActive,
          ]}
          onPress={() => onChange('si')}
        >
          <Text style={value === 'si' ? styles.yesNoTextActive : styles.yesNoText}>Sí</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.yesNoButton,
            value === 'no' && styles.yesNoButtonActive,
          ]}
          onPress={() => onChange('no')}
        >
          <Text style={value === 'no' ? styles.yesNoTextActive : styles.yesNoText}>No</Text>
        </TouchableOpacity>
      </View>
    </View>
    {value === 'si' && onChangeDetail && (
      <TextInput
        style={[styles.input, styles.inputMultiline]}
        placeholder={detailPlaceholder}
        placeholderTextColor="#9CA3AF"
        multiline
        value={detail}
        onChangeText={onChangeDetail}
      />
    )}
  </View>
);

const OptionChips = ({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) => (
  <View style={styles.inputGroup}>
    <Text style={styles.inputLabel}>{label}</Text>
    <View style={styles.chipsRow}>
      {options.map(opt => (
        <TouchableOpacity
          key={opt}
          style={[
            styles.chip,
            value === opt && styles.chipActive,
          ]}
          onPress={() => onChange(opt)}
        >
          <Text style={value === opt ? styles.chipTextActive : styles.chipText}>
            {opt}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  </View>
);

/* ==== ESTILOS ==== */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fdf2f8',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 10,
  },
  brand: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ec4899',
    fontFamily: FONT_FAMILY,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 4,
    fontFamily: FONT_FAMILY,
  },
  subtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 6,
    lineHeight: 18,
    fontFamily: FONT_FAMILY,
  },
  stepPills: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    gap: 8,
  },
  stepPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#fce7f3',
  },
  stepPillActive: {
    backgroundColor: '#ec4899',
  },
  stepPillText: {
    fontSize: 12,
    color: '#ec4899',
    fontWeight: '500',
    fontFamily: FONT_FAMILY,
  },
  stepPillTextActive: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600',
    fontFamily: FONT_FAMILY,
  },
  stepInfo: {
    marginLeft: 10,
  },
  stepInfoText: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: FONT_FAMILY,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
    marginTop: 20,
    marginBottom: 8,
    fontFamily: FONT_FAMILY,
  },
  inputGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 4,
    fontFamily: FONT_FAMILY,
  },
  input: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: '#ffffff',
    color: '#0f172a',
    fontFamily: FONT_FAMILY,
  },
  inputMultiline: {
    minHeight: 70,
    textAlignVertical: 'top',
  },
  smallInputGroup: {
    flex: 1,
    marginRight: 8,
  },
  smallInput: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    backgroundColor: '#ffffff',
    color: '#0f172a',
    fontFamily: FONT_FAMILY,
  },
  divider: {
    marginVertical: 18,
    height: 1,
    backgroundColor: '#e5e7eb',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    backgroundColor: 'rgba(253,242,248,0.96)',
  },
  primaryButton: {
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 999,
    backgroundColor: '#ec4899',
    shadowColor: '#ec4899',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
    fontFamily: FONT_FAMILY,
  },
  secondaryButton: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#fff',
  },
  secondaryButtonText: {
    color: '#4b5563',
    fontWeight: '500',
    fontSize: 14,
    fontFamily: FONT_FAMILY,
  },
  yesNoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  yesNoButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  yesNoButton: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
  },
  yesNoButtonActive: {
    backgroundColor: '#ec4899',
    borderColor: '#ec4899',
  },
  yesNoText: {
    fontSize: 13,
    color: '#4b5563',
    fontWeight: '500',
    fontFamily: FONT_FAMILY,
  },
  yesNoTextActive: {
    fontSize: 13,
    color: '#ffffff',
    fontWeight: '600',
    fontFamily: FONT_FAMILY,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 4,
    backgroundColor: '#fff',
  },
  chipActive: {
    backgroundColor: '#ec4899',
    borderColor: '#ec4899',
  },
  chipText: {
    fontSize: 12,
    color: '#4b5563',
    fontFamily: FONT_FAMILY,
  },
  chipTextActive: {
    fontSize: 12,
    color: '#ffffff',
    fontWeight: '600',
    fontFamily: FONT_FAMILY,
  },
  inlineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  genderRow: {
    flexDirection: 'row',
    gap: 8,
  },
  genderChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
    alignItems: 'center',
  },
  genderChipActive: {
    backgroundColor: '#ec4899',
    borderColor: '#ec4899',
  },
  genderChipText: {
    fontSize: 14,
    color: '#4b5563',
    fontWeight: '500',
    fontFamily: FONT_FAMILY,
  },
  genderChipTextActive: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '600',
    fontFamily: FONT_FAMILY,
  },
  datePickerWrapper: {
    marginTop: 8,
    backgroundColor: '#020617',
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: Platform.OS === 'ios' ? 12 : 0,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 5,
  },
  datePickerDone: {
    marginTop: 8,
    alignSelf: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#ec4899',
  },
  datePickerDoneText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
    fontFamily: FONT_FAMILY,
  },
});

export default ClinicalHistoryScreen;
