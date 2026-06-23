namespace wtc_api.Models;

public static class UserRole
{
    public const string Operador = "operador";
    public const string Cliente = "cliente";

    public static bool IsValid(string role)
    {
        return role is Operador or Cliente;
    }
}
