package com.example.carteirainvestimento.config;

import com.example.carteirainvestimento.domain.Acao;
import com.example.carteirainvestimento.domain.AtivoCarteira;
import com.example.carteirainvestimento.domain.Carteira;
import com.example.carteirainvestimento.domain.Corretora;
import com.example.carteirainvestimento.domain.Usuario;
import com.example.carteirainvestimento.enums.Mercado;
import com.example.carteirainvestimento.enums.Moeda;
import com.example.carteirainvestimento.enums.PerfilUsuario;
import com.example.carteirainvestimento.repository.AcaoRepository;
import com.example.carteirainvestimento.repository.AtivoCarteiraRepository;
import com.example.carteirainvestimento.repository.CarteiraRepository;
import com.example.carteirainvestimento.repository.CorretoraRepository;
import com.example.carteirainvestimento.repository.UsuarioRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Profile("dev")
public class DemoDataInitializer implements CommandLineRunner {
    private final UsuarioRepository usuarios;
    private final CarteiraRepository carteiras;
    private final AcaoRepository acoes;
    private final CorretoraRepository corretoras;
    private final AtivoCarteiraRepository ativos;
    private final PasswordEncoder encoder;
    private final boolean enabled;
    private final String email;
    private final String password;

    public DemoDataInitializer(UsuarioRepository usuarios, CarteiraRepository carteiras,
            AcaoRepository acoes, CorretoraRepository corretoras, AtivoCarteiraRepository ativos,
            PasswordEncoder encoder,
            @Value("${app.demo-account.enabled:false}") boolean enabled,
            @Value("${app.demo-account.email:admin.demo@carteira.local}") String email,
            @Value("${app.demo-account.password:}") String password) {
        this.usuarios = usuarios;
        this.carteiras = carteiras;
        this.acoes = acoes;
        this.corretoras = corretoras;
        this.ativos = ativos;
        this.encoder = encoder;
        this.enabled = enabled;
        this.email = email;
        this.password = password;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!enabled) return;
        if (password.length() < 12) {
            throw new IllegalStateException("app.demo-account.password deve ter ao menos 12 caracteres");
        }
        if (usuarios.findByEmailIgnoreCase(email).isPresent()) return;

        OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);
        Usuario usuario = new Usuario();
        usuario.setNome("Administrador Demo");
        usuario.setEmail(email.trim().toLowerCase());
        usuario.setSenha(encoder.encode(password));
        usuario.setPerfil(PerfilUsuario.ADMIN);
        usuario.setAtivo(true);
        usuario.setCriadoEm(now);
        usuario.setAtualizadoEm(now);
        usuarios.save(usuario);

        Carteira carteira = new Carteira();
        carteira.setUsuario(usuario);
        carteira.setNome("Carteira de demonstração");
        carteira.setDescricao("Carteira inicial para testar o dashboard");
        carteira.setDataCriacao(now);
        carteiras.save(carteira);

        Corretora corretora = corretoras.findByCnpj("00000000000191").orElseGet(() -> {
            Corretora c = new Corretora();
            c.setCnpj("00000000000191");
            c.setRazaoSocial("Corretora Demo S.A.");
            c.setNomeFantasia("Demo Invest");
            c.setValidadaMercadoFinanceiro(true);
            c.setDataCadastro(now);
            return corretoras.save(c);
        });

        adicionarPosicao(carteira, corretora, acao("PETR4", "Petrobras", new BigDecimal("38.50"), now, "BR"),
                new BigDecimal("100"), new BigDecimal("35.20"));
        adicionarPosicao(carteira, corretora, acao("VALE3", "Vale", new BigDecimal("62.10"), now, "BR"),
                new BigDecimal("50"), new BigDecimal("58.40"));
    }

    private Acao acao(String ticker, String nome, BigDecimal cotacao, OffsetDateTime now, String pais) {
        return acoes.findByTicker(ticker).orElseGet(() -> {
            Acao a = new Acao();
            a.setTicker(ticker);
            a.setNomeEmpresa(nome);
            a.setMercado(Mercado.BRASIL);
            a.setMoeda(Moeda.BRL);
            a.setCotacaoAtual(cotacao);
            a.setDataHoraCotacao(now);
            a.setListingCountryCode(pais);
            a.setDataSource("DEMO");
            return acoes.save(a);
        });
    }

    private void adicionarPosicao(Carteira carteira, Corretora corretora, Acao acao,
            BigDecimal quantidade, BigDecimal precoMedio) {
        if (ativos.existsByCarteiraIdAndAcaoIdAndCorretoraId(carteira.getId(), acao.getId(), corretora.getId())) return;
        AtivoCarteira ativo = new AtivoCarteira();
        ativo.setCarteira(carteira);
        ativo.setCorretora(corretora);
        ativo.setAcao(acao);
        ativo.setQuantidade(quantidade);
        ativo.setPrecoMedio(precoMedio);
        ativo.setDataPrimeiraCompra(LocalDate.now().minusMonths(2));
        ativo.setCambioHistoricoComprovado(true);
        ativos.save(ativo);
    }
}
