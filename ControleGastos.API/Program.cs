
using ControleGastos.API.Data;
using ControleGastos.API.Endpoints;
using Microsoft.EntityFrameworkCore;


var builder = WebApplication.CreateBuilder(args);

// Configuração do Banco de Dados SQLite usando o arquivo 'banco.db'
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite("Data Source=banco.db"));

// Define a política que libera o acesso para o React se comunicar com a API
builder.Services.AddCors(options =>
{
    options.AddPolicy("LiberarReact", policy =>
    {
        policy.AllowAnyOrigin()   // Permite requisições de qualquer endereço (ideal para desenvolvimento)
              .AllowAnyHeader()   // Permite qualquer cabeçalho HTTP
              .AllowAnyMethod();  // Permite GET, POST, PUT, DELETE, etc.
    });
});


// Adiciona os serviços do OpenAPI (Swagger) para documentação
builder.Services.AddOpenApi();

var app = builder.Build();

// Configura o pipeline de requisições HTTP
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseCors("LiberarReact");

app.MapPessoaEndpoints();

app.MapTransacaoEndpoints();


// Comando que inicializa e roda API, permitindo que ela escute requisições HTTP e responda a elas.
app.Run();
