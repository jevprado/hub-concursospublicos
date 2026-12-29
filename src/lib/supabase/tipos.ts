
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "cargos": {
                  Row: {
                    "cadastro_reserva": number | null,"codigo": string | null,"concurso_id": string,"criado_em": string,"de_interesse": boolean,"dono": string,"id": string,"jornada": string | null,"lotacao": string | null,"nome": string,"remuneracao": number | null,"requisitos": string | null,"taxa": number | null,"vagas_imediatas": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "cadastro_reserva"?: number | null,"codigo"?: string | null,"concurso_id": string,"criado_em"?: string,"de_interesse"?: boolean,"dono"?: string,"id"?: string,"jornada"?: string | null,"lotacao"?: string | null,"nome": string,"remuneracao"?: number | null,"requisitos"?: string | null,"taxa"?: number | null,"vagas_imediatas"?: number | null
                  }
                  Update: {
                    "cadastro_reserva"?: number | null,"codigo"?: string | null,"concurso_id"?: string,"criado_em"?: string,"de_interesse"?: boolean,"dono"?: string,"id"?: string,"jornada"?: string | null,"lotacao"?: string | null,"nome"?: string,"remuneracao"?: number | null,"requisitos"?: string | null,"taxa"?: number | null,"vagas_imediatas"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "cargos_concurso_id_dono_fkey"
      columns: ["concurso_id","dono"]
isOneToOne: false
      referencedRelation: "concursos"
      referencedColumns: ["id","dono"]
    }
                  ]
                },"concursos": {
                  Row: {
                    "anotacoes": string | null,"arquivado_em": string | null,"banca": string | null,"cor": string,"criado_em": string,"descricao": string | null,"dono": string,"fuso": string,"icone": string,"id": string,"link": string | null,"numero_edital": string | null,"orgao": string,"situacao": string,"validade": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "anotacoes"?: string | null,"arquivado_em"?: string | null,"banca"?: string | null,"cor"?: string,"criado_em"?: string,"descricao"?: string | null,"dono"?: string,"fuso"?: string,"icone"?: string,"id"?: string,"link"?: string | null,"numero_edital"?: string | null,"orgao": string,"situacao"?: string,"validade"?: string | null
                  }
                  Update: {
                    "anotacoes"?: string | null,"arquivado_em"?: string | null,"banca"?: string | null,"cor"?: string,"criado_em"?: string,"descricao"?: string | null,"dono"?: string,"fuso"?: string,"icone"?: string,"id"?: string,"link"?: string | null,"numero_edital"?: string | null,"orgao"?: string,"situacao"?: string,"validade"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"disciplinas": {
                  Row: {
                    "concurso_id": string,"criado_em": string,"dono": string,"grupo": string | null,"id": string,"nome": string
                  }
                  ComputedFields: never
                  Insert: {
                    "concurso_id": string,"criado_em"?: string,"dono"?: string,"grupo"?: string | null,"id"?: string,"nome": string
                  }
                  Update: {
                    "concurso_id"?: string,"criado_em"?: string,"dono"?: string,"grupo"?: string | null,"id"?: string,"nome"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "disciplinas_concurso_id_dono_fkey"
      columns: ["concurso_id","dono"]
isOneToOne: false
      referencedRelation: "concursos"
      referencedColumns: ["id","dono"]
    }
                  ]
                },"evento_cargos": {
                  Row: {
                    "cargo_id": string,"concurso_id": string,"dono": string,"evento_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cargo_id": string,"concurso_id": string,"dono"?: string,"evento_id": string
                  }
                  Update: {
                    "cargo_id"?: string,"concurso_id"?: string,"dono"?: string,"evento_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "evento_cargos_cargo_id_concurso_id_dono_fkey"
      columns: ["cargo_id","concurso_id","dono"]
isOneToOne: false
      referencedRelation: "cargos"
      referencedColumns: ["id","concurso_id","dono"]
    },{
      foreignKeyName: "evento_cargos_evento_id_concurso_id_dono_fkey"
      columns: ["evento_id","concurso_id","dono"]
isOneToOne: false
      referencedRelation: "eventos"
      referencedColumns: ["id","concurso_id","dono"]
    }
                  ]
                },"eventos": {
                  Row: {
                    "concurso_id": string,"criado_em": string,"data_fim": string | null,"data_inicio": string,"dias_uteis": boolean,"dono": string,"hora_abertura": string | null,"hora_encerramento": string | null,"id": string,"para_todos": boolean,"provavel": boolean,"publico": string | null,"tipo": string,"titulo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "concurso_id": string,"criado_em"?: string,"data_fim"?: string | null,"data_inicio": string,"dias_uteis"?: boolean,"dono"?: string,"hora_abertura"?: string | null,"hora_encerramento"?: string | null,"id"?: string,"para_todos"?: boolean,"provavel"?: boolean,"publico"?: string | null,"tipo": string,"titulo": string
                  }
                  Update: {
                    "concurso_id"?: string,"criado_em"?: string,"data_fim"?: string | null,"data_inicio"?: string,"dias_uteis"?: boolean,"dono"?: string,"hora_abertura"?: string | null,"hora_encerramento"?: string | null,"id"?: string,"para_todos"?: boolean,"provavel"?: boolean,"publico"?: string | null,"tipo"?: string,"titulo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "eventos_concurso_id_dono_fkey"
      columns: ["concurso_id","dono"]
isOneToOne: false
      referencedRelation: "concursos"
      referencedColumns: ["id","dono"]
    }
                  ]
                },"topicos": {
                  Row: {
                    "anotacoes": string | null,"disciplina_id": string,"dono": string,"id": string,"ordem": number,"status": string,"texto": string
                  }
                  ComputedFields: never
                  Insert: {
                    "anotacoes"?: string | null,"disciplina_id": string,"dono"?: string,"id"?: string,"ordem": number,"status"?: string,"texto": string
                  }
                  Update: {
                    "anotacoes"?: string | null,"disciplina_id"?: string,"dono"?: string,"id"?: string,"ordem"?: number,"status"?: string,"texto"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "topicos_disciplina_id_dono_fkey"
      columns: ["disciplina_id","dono"]
isOneToOne: false
      referencedRelation: "disciplinas"
      referencedColumns: ["id","dono"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "adicionar_topicos":
{ Args: { "p_disciplina": string,"p_textos": (string)[] }; Returns: undefined
                           },
"criar_disciplina":
{ Args: { "p_concurso": string,"p_grupo": string,"p_nome": string,"p_textos": (string)[] }; Returns: string
                           },
"salvar_evento":
{ Args: { "p_cargos": (string)[],"p_concurso": string,"p_dados": Json,"p_evento"?: string }; Returns: string
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            
          }
        }
} as const
