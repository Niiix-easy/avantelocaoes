export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      carriers: {
        Row: {
          ativo: boolean
          cnpj: string | null
          created_at: string
          email: string | null
          id: string
          nome: string
          regioes: string | null
          telefone: string | null
        }
        Insert: {
          ativo?: boolean
          cnpj?: string | null
          created_at?: string
          email?: string | null
          id?: string
          nome: string
          regioes?: string | null
          telefone?: string | null
        }
        Update: {
          ativo?: boolean
          cnpj?: string | null
          created_at?: string
          email?: string | null
          id?: string
          nome?: string
          regioes?: string | null
          telefone?: string | null
        }
        Relationships: []
      }
      categories: {
        Row: {
          ativo: boolean
          created_at: string
          descricao: string | null
          id: string
          nome: string
          ordem: number
          slug: string
        }
        Insert: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          id?: string
          nome: string
          ordem?: number
          slug: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          id?: string
          nome?: string
          ordem?: number
          slug?: string
        }
        Relationships: []
      }
      clients: {
        Row: {
          cep: string | null
          cidade: string | null
          created_at: string
          documento: string | null
          email: string | null
          empresa: string | null
          endereco: string | null
          estado: string | null
          id: string
          nome: string
          observacoes: string | null
          status: string
          telefone: string | null
          user_id: string | null
        }
        Insert: {
          cep?: string | null
          cidade?: string | null
          created_at?: string
          documento?: string | null
          email?: string | null
          empresa?: string | null
          endereco?: string | null
          estado?: string | null
          id?: string
          nome: string
          observacoes?: string | null
          status?: string
          telefone?: string | null
          user_id?: string | null
        }
        Update: {
          cep?: string | null
          cidade?: string | null
          created_at?: string
          documento?: string | null
          email?: string | null
          empresa?: string | null
          endereco?: string | null
          estado?: string | null
          id?: string
          nome?: string
          observacoes?: string | null
          status?: string
          telefone?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      commissions: {
        Row: {
          base: number
          created_at: string
          id: string
          order_id: string | null
          partner_id: string
          percentual: number
          repassado_em: string | null
          status: string
          valor_comissao: number
          valor_repasse: number
        }
        Insert: {
          base?: number
          created_at?: string
          id?: string
          order_id?: string | null
          partner_id: string
          percentual?: number
          repassado_em?: string | null
          status?: string
          valor_comissao?: number
          valor_repasse?: number
        }
        Update: {
          base?: number
          created_at?: string
          id?: string
          order_id?: string | null
          partner_id?: string
          percentual?: number
          repassado_em?: string | null
          status?: string
          valor_comissao?: number
          valor_repasse?: number
        }
        Relationships: [
          {
            foreignKeyName: "commissions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commissions_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          assunto: string | null
          created_at: string
          email: string
          id: string
          lido: boolean
          mensagem: string
          nome: string
          telefone: string | null
        }
        Insert: {
          assunto?: string | null
          created_at?: string
          email: string
          id?: string
          lido?: boolean
          mensagem: string
          nome: string
          telefone?: string | null
        }
        Update: {
          assunto?: string | null
          created_at?: string
          email?: string
          id?: string
          lido?: boolean
          mensagem?: string
          nome?: string
          telefone?: string | null
        }
        Relationships: []
      }
      container_units: {
        Row: {
          codigo: string
          condicao: string | null
          created_at: string
          id: string
          local_cidade: string | null
          local_estado: string | null
          numero_serie: string | null
          observacoes: string | null
          partner_id: string | null
          product_id: string | null
          status: string
          tamanho: string | null
        }
        Insert: {
          codigo: string
          condicao?: string | null
          created_at?: string
          id?: string
          local_cidade?: string | null
          local_estado?: string | null
          numero_serie?: string | null
          observacoes?: string | null
          partner_id?: string | null
          product_id?: string | null
          status?: string
          tamanho?: string | null
        }
        Update: {
          codigo?: string
          condicao?: string | null
          created_at?: string
          id?: string
          local_cidade?: string | null
          local_estado?: string | null
          numero_serie?: string | null
          observacoes?: string | null
          partner_id?: string | null
          product_id?: string | null
          status?: string
          tamanho?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "container_units_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "container_units_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_events: {
        Row: {
          contract_id: string
          created_at: string
          created_by: string | null
          descricao: string
          id: string
          tipo: string
        }
        Insert: {
          contract_id: string
          created_at?: string
          created_by?: string | null
          descricao: string
          id?: string
          tipo?: string
        }
        Update: {
          contract_id?: string
          created_at?: string
          created_by?: string | null
          descricao?: string
          id?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_events_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
        ]
      }
      contracts: {
        Row: {
          assinado_em: string | null
          client_id: string | null
          cliente_id: string | null
          created_at: string
          documento_url: string | null
          fim: string | null
          id: string
          inicio: string | null
          numero: string
          order_id: string | null
          status: string
          tipo: string
          valor_mensal: number | null
        }
        Insert: {
          assinado_em?: string | null
          client_id?: string | null
          cliente_id?: string | null
          created_at?: string
          documento_url?: string | null
          fim?: string | null
          id?: string
          inicio?: string | null
          numero: string
          order_id?: string | null
          status?: string
          tipo?: string
          valor_mensal?: number | null
        }
        Update: {
          assinado_em?: string | null
          client_id?: string | null
          cliente_id?: string | null
          created_at?: string
          documento_url?: string | null
          fim?: string | null
          id?: string
          inicio?: string | null
          numero?: string
          order_id?: string | null
          status?: string
          tipo?: string
          valor_mensal?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "contracts_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contracts_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          ativo: boolean
          codigo: string
          created_at: string
          desconto_percent: number
          id: string
          valido_ate: string | null
        }
        Insert: {
          ativo?: boolean
          codigo: string
          created_at?: string
          desconto_percent?: number
          id?: string
          valido_ate?: string | null
        }
        Update: {
          ativo?: boolean
          codigo?: string
          created_at?: string
          desconto_percent?: number
          id?: string
          valido_ate?: string | null
        }
        Relationships: []
      }
      crm_notes: {
        Row: {
          author_id: string | null
          canal: string
          contato: string | null
          created_at: string
          id: string
          nota: string
          proximo_contato: string | null
          quote_id: string | null
        }
        Insert: {
          author_id?: string | null
          canal?: string
          contato?: string | null
          created_at?: string
          id?: string
          nota: string
          proximo_contato?: string | null
          quote_id?: string | null
        }
        Update: {
          author_id?: string | null
          canal?: string
          contato?: string | null
          created_at?: string
          id?: string
          nota?: string
          proximo_contato?: string | null
          quote_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_notes_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quote_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      deliveries: {
        Row: {
          agendado_para: string | null
          carrier_id: string | null
          cep: string | null
          cidade: string | null
          cliente_id: string | null
          created_at: string
          custo: number | null
          endereco: string | null
          estado: string | null
          id: string
          order_id: string | null
          status: string
          tipo: string
          unit_id: string | null
        }
        Insert: {
          agendado_para?: string | null
          carrier_id?: string | null
          cep?: string | null
          cidade?: string | null
          cliente_id?: string | null
          created_at?: string
          custo?: number | null
          endereco?: string | null
          estado?: string | null
          id?: string
          order_id?: string | null
          status?: string
          tipo?: string
          unit_id?: string | null
        }
        Update: {
          agendado_para?: string | null
          carrier_id?: string | null
          cep?: string | null
          cidade?: string | null
          cliente_id?: string | null
          created_at?: string
          custo?: number | null
          endereco?: string | null
          estado?: string | null
          id?: string
          order_id?: string | null
          status?: string
          tipo?: string
          unit_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "deliveries_carrier_id_fkey"
            columns: ["carrier_id"]
            isOneToOne: false
            referencedRelation: "carriers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliveries_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliveries_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "container_units"
            referencedColumns: ["id"]
          },
        ]
      }
      inspections: {
        Row: {
          created_at: string
          data: string
          delivery_id: string | null
          id: string
          observacoes: string | null
          resultado: string
          tipo: string
          unit_id: string
        }
        Insert: {
          created_at?: string
          data?: string
          delivery_id?: string | null
          id?: string
          observacoes?: string | null
          resultado?: string
          tipo?: string
          unit_id: string
        }
        Update: {
          created_at?: string
          data?: string
          delivery_id?: string | null
          id?: string
          observacoes?: string | null
          resultado?: string
          tipo?: string
          unit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inspections_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "deliveries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inspections_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "container_units"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenances: {
        Row: {
          created_at: string
          custo: number | null
          descricao: string | null
          fim: string | null
          id: string
          inicio: string | null
          status: string
          tipo: string
          unit_id: string
        }
        Insert: {
          created_at?: string
          custo?: number | null
          descricao?: string | null
          fim?: string | null
          id?: string
          inicio?: string | null
          status?: string
          tipo?: string
          unit_id: string
        }
        Update: {
          created_at?: string
          custo?: number | null
          descricao?: string | null
          fim?: string | null
          id?: string
          inicio?: string | null
          status?: string
          tipo?: string
          unit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "maintenances_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "container_units"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          lido: boolean
          link: string | null
          mensagem: string | null
          titulo: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          lido?: boolean
          link?: string | null
          mensagem?: string | null
          titulo: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          lido?: boolean
          link?: string | null
          mensagem?: string | null
          titulo?: string
          user_id?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          client_id: string | null
          cliente_id: string | null
          created_at: string
          fim: string | null
          id: string
          inicio: string | null
          modalidade: string
          origem: string
          partner_id: string | null
          product_id: string | null
          proposal_id: string | null
          status: string
          unit_id: string | null
          valor_total: number | null
        }
        Insert: {
          client_id?: string | null
          cliente_id?: string | null
          created_at?: string
          fim?: string | null
          id?: string
          inicio?: string | null
          modalidade?: string
          origem?: string
          partner_id?: string | null
          product_id?: string | null
          proposal_id?: string | null
          status?: string
          unit_id?: string | null
          valor_total?: number | null
        }
        Update: {
          client_id?: string | null
          cliente_id?: string | null
          created_at?: string
          fim?: string | null
          id?: string
          inicio?: string | null
          modalidade?: string
          origem?: string
          partner_id?: string | null
          product_id?: string | null
          proposal_id?: string | null
          status?: string
          unit_id?: string | null
          valor_total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "container_units"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_applications: {
        Row: {
          cidade: string
          cnpj: string
          created_at: string
          email: string
          estado: string
          id: string
          mensagem: string | null
          qtd_containers: number | null
          razao_social: string
          responsavel: string
          status: string
          telefone: string
          tipos: string | null
        }
        Insert: {
          cidade: string
          cnpj: string
          created_at?: string
          email: string
          estado: string
          id?: string
          mensagem?: string | null
          qtd_containers?: number | null
          razao_social: string
          responsavel: string
          status?: string
          telefone: string
          tipos?: string | null
        }
        Update: {
          cidade?: string
          cnpj?: string
          created_at?: string
          email?: string
          estado?: string
          id?: string
          mensagem?: string | null
          qtd_containers?: number | null
          razao_social?: string
          responsavel?: string
          status?: string
          telefone?: string
          tipos?: string | null
        }
        Relationships: []
      }
      partners: {
        Row: {
          application_id: string | null
          ativo: boolean
          cidade: string | null
          cnpj: string | null
          comissao_percent: number
          created_at: string
          email: string | null
          estado: string | null
          id: string
          razao_social: string
          telefone: string | null
          user_id: string | null
        }
        Insert: {
          application_id?: string | null
          ativo?: boolean
          cidade?: string | null
          cnpj?: string | null
          comissao_percent?: number
          created_at?: string
          email?: string | null
          estado?: string | null
          id?: string
          razao_social: string
          telefone?: string | null
          user_id?: string | null
        }
        Update: {
          application_id?: string | null
          ativo?: boolean
          cidade?: string | null
          cnpj?: string | null
          comissao_percent?: number
          created_at?: string
          email?: string | null
          estado?: string | null
          id?: string
          razao_social?: string
          telefone?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      payments: {
        Row: {
          cliente_id: string | null
          contract_id: string | null
          created_at: string
          descricao: string
          id: string
          metodo: string | null
          order_id: string | null
          pago_em: string | null
          status: string
          valor: number
          vencimento: string
        }
        Insert: {
          cliente_id?: string | null
          contract_id?: string | null
          created_at?: string
          descricao: string
          id?: string
          metodo?: string | null
          order_id?: string | null
          pago_em?: string | null
          status?: string
          valor: number
          vencimento: string
        }
        Update: {
          cliente_id?: string | null
          contract_id?: string | null
          created_at?: string
          descricao?: string
          id?: string
          metodo?: string | null
          order_id?: string | null
          pago_em?: string | null
          status?: string
          valor?: number
          vencimento?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category_id: string | null
          cidade: string | null
          condicao: string | null
          contratacao_direta: boolean
          created_at: string
          created_by: string | null
          descricao: string | null
          estado: string | null
          id: string
          imagem_url: string | null
          modalidade: string
          partner_id: string | null
          preco_locacao_mensal: number | null
          preco_venda: number | null
          publicado: boolean
          slug: string
          tamanho: string | null
          titulo: string
          updated_at: string
        }
        Insert: {
          category_id?: string | null
          cidade?: string | null
          condicao?: string | null
          contratacao_direta?: boolean
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          estado?: string | null
          id?: string
          imagem_url?: string | null
          modalidade?: string
          partner_id?: string | null
          preco_locacao_mensal?: number | null
          preco_venda?: number | null
          publicado?: boolean
          slug: string
          tamanho?: string | null
          titulo: string
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          cidade?: string | null
          condicao?: string | null
          contratacao_direta?: boolean
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          estado?: string | null
          id?: string
          imagem_url?: string | null
          modalidade?: string
          partner_id?: string | null
          preco_locacao_mensal?: number | null
          preco_venda?: number | null
          publicado?: boolean
          slug?: string
          tamanho?: string | null
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          cidade: string | null
          created_at: string
          documento: string | null
          empresa: string | null
          estado: string | null
          id: string
          nome: string | null
          telefone: string | null
          updated_at: string
        }
        Insert: {
          cidade?: string | null
          created_at?: string
          documento?: string | null
          empresa?: string | null
          estado?: string | null
          id: string
          nome?: string | null
          telefone?: string | null
          updated_at?: string
        }
        Update: {
          cidade?: string | null
          created_at?: string
          documento?: string | null
          empresa?: string | null
          estado?: string | null
          id?: string
          nome?: string | null
          telefone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      proposals: {
        Row: {
          cliente_id: string | null
          condicoes: string | null
          created_at: string
          frete: number | null
          id: string
          modalidade: string
          prazo_meses: number | null
          quote_id: string | null
          resposta_cliente: string | null
          status: string
          titulo: string
          validade: string | null
          valor_mensal: number | null
          valor_total: number | null
        }
        Insert: {
          cliente_id?: string | null
          condicoes?: string | null
          created_at?: string
          frete?: number | null
          id?: string
          modalidade?: string
          prazo_meses?: number | null
          quote_id?: string | null
          resposta_cliente?: string | null
          status?: string
          titulo: string
          validade?: string | null
          valor_mensal?: number | null
          valor_total?: number | null
        }
        Update: {
          cliente_id?: string | null
          condicoes?: string | null
          created_at?: string
          frete?: number | null
          id?: string
          modalidade?: string
          prazo_meses?: number | null
          quote_id?: string | null
          resposta_cliente?: string | null
          status?: string
          titulo?: string
          validade?: string | null
          valor_mensal?: number | null
          valor_total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "proposals_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quote_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_requests: {
        Row: {
          cep: string | null
          cidade: string | null
          created_at: string
          email: string
          empresa: string | null
          estado: string | null
          id: string
          mensagem: string | null
          modalidade: string
          nome: string
          periodo: string | null
          product_id: string | null
          quantidade: number
          status: string
          telefone: string
          tipo_container: string | null
          user_id: string | null
        }
        Insert: {
          cep?: string | null
          cidade?: string | null
          created_at?: string
          email: string
          empresa?: string | null
          estado?: string | null
          id?: string
          mensagem?: string | null
          modalidade?: string
          nome: string
          periodo?: string | null
          product_id?: string | null
          quantidade?: number
          status?: string
          telefone: string
          tipo_container?: string | null
          user_id?: string | null
        }
        Update: {
          cep?: string | null
          cidade?: string | null
          created_at?: string
          email?: string
          empresa?: string | null
          estado?: string | null
          id?: string
          mensagem?: string | null
          modalidade?: string
          nome?: string
          periodo?: string | null
          product_id?: string | null
          quantidade?: number
          status?: string
          telefone?: string
          tipo_container?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quote_requests_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      reservations: {
        Row: {
          cliente_id: string | null
          created_at: string
          fim: string | null
          id: string
          inicio: string
          order_id: string | null
          status: string
          unit_id: string
        }
        Insert: {
          cliente_id?: string | null
          created_at?: string
          fim?: string | null
          id?: string
          inicio: string
          order_id?: string | null
          status?: string
          unit_id: string
        }
        Update: {
          cliente_id?: string | null
          created_at?: string
          fim?: string | null
          id?: string
          inicio?: string
          order_id?: string | null
          status?: string
          unit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reservations_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "container_units"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          email: string | null
          facebook: string | null
          ga_id: string | null
          id: number
          instagram: string | null
          linkedin: string | null
          telefone: string | null
          tiktok: string | null
          updated_at: string
          whatsapp: string | null
          youtube: string | null
        }
        Insert: {
          email?: string | null
          facebook?: string | null
          ga_id?: string | null
          id?: number
          instagram?: string | null
          linkedin?: string | null
          telefone?: string | null
          tiktok?: string | null
          updated_at?: string
          whatsapp?: string | null
          youtube?: string | null
        }
        Update: {
          email?: string | null
          facebook?: string | null
          ga_id?: string | null
          id?: number
          instagram?: string | null
          linkedin?: string | null
          telefone?: string | null
          tiktok?: string | null
          updated_at?: string
          whatsapp?: string | null
          youtube?: string | null
        }
        Relationships: []
      }
      unit_movements: {
        Row: {
          created_at: string
          created_by: string | null
          de_status: string | null
          descricao: string | null
          id: string
          para_status: string | null
          tipo: string
          unit_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          de_status?: string | null
          descricao?: string | null
          id?: string
          para_status?: string | null
          tipo?: string
          unit_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          de_status?: string | null
          descricao?: string | null
          id?: string
          para_status?: string | null
          tipo?: string
          unit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "unit_movements_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "container_units"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_security_audit: {
        Args: never
        Returns: {
          detalhe: string
          nivel: string
          problema: string
          tabela: string
        }[]
      }
      approve_partner: { Args: { _application_id: string }; Returns: string }
      direct_hire: {
        Args: {
          _cep: string
          _cidade: string
          _estado: string
          _product_id: string
        }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      owns_client: { Args: { _client_id: string }; Returns: boolean }
      owns_order: { Args: { _order_id: string }; Returns: boolean }
      owns_partner: { Args: { _partner_id: string }; Returns: boolean }
      product_availability: { Args: { _product_id: string }; Returns: number }
      respond_proposal: {
        Args: { _acao: string; _id: string; _mensagem: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "parceiro" | "cliente"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "parceiro", "cliente"],
    },
  },
} as const
