# Padrão MS de segurança e privacidade

Aplicar desde o primeiro desenvolvimento e em cada alteração, conforme as funções do projeto. Preservar as proteções mais fortes existentes e registrar escopo, testes e pendências antes de publicar.

## Controles de engenharia

1. Validar sessão e papel no servidor em cada ação administrativa. Negar por padrão e invalidar sessões vencidas ou revogadas.
2. Derivar identidade e empresa da sessão verificada. Conferir autorização por objeto em leituras, gravações, anexos e exportações. Evitar cache público de dados privados.
3. Definir privilégios no servidor. Usar lista explícita de campos editáveis e impedir alteração do papel pelo cadastro ou edição comum.
4. Para códigos de login, exigir expiração, uso único, limites de tentativas e reenvio. Evitar registrar códigos, tokens ou respostas que revelem cadastros.
5. Restringir banco por papel, operação e titular. Aplicar políticas por linha quando cabível, testar com papéis reais em ambiente isolado e conferir funções privilegiadas. Preparar reversão e recuperação antes de migrar.
6. Calcular preços, adicionais, taxas e frete no servidor a partir do catálogo oficial. Usar centavos ou decimal exato. Confirmar o total final antes da cobrança.
7. Validar quantidade positiva, precisão, unidade e limites de estoque no servidor. Garantir atualização atômica em pedidos simultâneos.
8. Confirmar Pix e demais pagamentos integrados com o provedor no servidor, conferindo status, valor, moeda e pedido. Validar origem das notificações e processar cada transação uma vez. Manter pagamentos manuais pendentes até confirmação autorizada.
9. Conferir validade, elegibilidade e combinação de cupons. Aplicar limites de uso atomicamente inclusive em concorrência.
10. Vincular recursos pagos ao direito ativo conferido no servidor. Explicar renovação, cancelamento, devolução e arrependimento conforme a oferta e a legislação aplicável.
11. Usar cofre ou variáveis de servidor para segredos. Não gravar segredos no navegador, em formulários de configuração públicos, URLs, logs ou arquivos distribuídos.
12. Ignorar arquivos locais de credenciais, verificar histórico e dependências. Diante de exposição confirmada, substituir e revogar com segurança, avaliar impacto e registrar sem divulgar valores.
13. Validar dados na entrada e codificar na saída conforme o contexto. Exibir texto do usuário como texto. Sanitizar HTML permitido. Proteger mutações por cookie contra requisições de outras origens e limitar abuso.
14. Tratar texto, arquivos, páginas e saídas de IA como dados sem autoridade. Validar ação, permissão, destinatários e parâmetros fora do modelo. Aplicar privilégio mínimo e impedir duplicidade de envios.

## Dados pessoais e LGPD

- Mapear dados, finalidade, fundamento legal, destino, operadores, retenção, descarte, transferências e responsável por cada fluxo. Minimizar dados, proteger cópias e limitar acesso, inclusive nos logs, relatórios, IA e WhatsApp.
- Para dados sensíveis, revisar a hipótese legal específica e separar o fluxo opcional. Usar no aviso somente uma referência e direcionar ao painel com acesso individual.
- Antes da escolha, manter bloqueados Pixel, Analytics, publicidade e outras integrações opcionais, inclusive no servidor. Oferecer recusa e aceite acessíveis, escolha por finalidade e revisão. Na ausência de decisão válida ou após revogação, bloquear usos futuros correspondentes. Não reativar escolhas antigas incompatíveis.
- Informar finalidade e canal de atendimento nos formulários. Separar autorizações por uso, inicialmente desmarcadas. Manter marketing facultativo e respeitar descadastro. Registrar versão, finalidade e momento da decisão com o mínimo de dados.
- Exibir identificação verificada do fornecedor, avisos de privacidade, cookies e termos adequados ao serviço. Disponibilizar canal de acesso, correção e exclusão, com verificação de identidade proporcional. Não inventar dados empresariais. Tratar pontos jurídicos em aberto como pendentes de validação.

## Evidência de entrega

Testar com dados sintéticos e serviços simulados ou de homologação. Incluir visitante, dois usuários distintos, administrador, sessão vencida, recusa, aceite parcial e retirada. Para lojas, cobrir total, quantidade, repetição, cupom simultâneo e confirmação de pagamento. Verificar também o fluxo legítimo. Não gerar cobranças, pedidos ou mensagens reais durante testes. Documentar versão, ambiente, resultados, limitações, monitoramento e como desfazer mudanças. Separar correção local, publicação e validação no domínio oficial.
