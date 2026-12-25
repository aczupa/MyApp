using System.ComponentModel.DataAnnotations;

namespace MyApp.api.Models.DTOs
{
    public class CoworkerDto
    {
        [Required, StringLength(200)]
        public string Nom { get; set; } = string.Empty;
    }
}
